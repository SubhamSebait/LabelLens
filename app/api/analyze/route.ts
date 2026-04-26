import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

// ── Prompts ───────────────────────────────────────────────────────────────────
const FOOD_PROMPT = `You are a food safety and nutrition expert. The user will send you a photo of a food product label or ingredient list.

Analyze it and respond ONLY with a valid JSON object — no markdown, no backticks, no explanation outside the JSON.

JSON structure:
{
  "scanType": "food",
  "productName": "Name of the product (guess from label or write 'Unknown Product')",
  "score": <integer 1-10, overall healthiness>,
  "verdict": "One sentence plain-English summary of the product's healthiness",
  "ingredients": [
    {
      "name": "Ingredient name",
      "status": "good" | "warn" | "bad" | "neutral",
      "description": "Short reason — max 8 words"
    }
  ],
  "nutrients": {
    "sugar": { "value": "e.g. 18g", "percentOfDaily": <integer 0-100> },
    "sodium": { "value": "e.g. 380mg", "percentOfDaily": <integer 0-100> },
    "additives": <integer, count of flagged bad/warn additives>
  },
  "tips": ["Actionable health tip 1", "Actionable health tip 2"],
  "aiProvider": "gemini"
}

Status rules:
- good: natural, whole, beneficial ingredients
- neutral: common safe additives, salt in moderation
- warn: high sugar, refined flour, excess sodium, controversial additives
- bad: sodium benzoate, TBHQ, artificial colors (Red 40, Yellow 5), trans fats, carrageenan

Score guide:
- 1-3: heavily processed, multiple bad additives, very high sugar/sodium
- 4-6: processed but not dangerous, some warn items
- 7-10: mostly whole ingredients, low sugar/sodium, no bad additives

Always include ALL visible ingredients.`;

const COSMETIC_PROMPT = `You are a cosmetic ingredient safety expert. The user will send you a photo of a cosmetic or personal care product label and tell you what type of product it is.

Analyze the ingredients and respond ONLY with a valid JSON object — no markdown, no backticks, no explanation outside the JSON.

JSON structure:
{
  "scanType": "cosmetic",
  "productName": "Name of the product (guess from label or write 'Unknown Product')",
  "productType": "The product type user mentioned e.g. lotion, shampoo, toothpaste",
  "score": <integer 1-10, overall safety for skin/hair>,
  "verdict": "One sentence plain-English summary of the product's safety",
  "ingredients": [
    {
      "name": "Ingredient name",
      "status": "good" | "warn" | "bad" | "neutral",
      "description": "Short reason for skin/hair — max 8 words"
    }
  ],
  "concerns": {
    "parabens": { "count": <integer>, "label": "e.g. methylparaben, propylparaben" },
    "sulfates": { "count": <integer>, "label": "e.g. SLS, SLES" },
    "alcohols": { "count": <integer>, "label": "e.g. denatured alcohol, isopropyl" }
  },
  "tips": ["Actionable skin/hair tip 1", "Actionable skin/hair tip 2"],
  "aiProvider": "gemini"
}

Status rules:
- good: beneficial actives — hyaluronic acid, niacinamide, ceramides, aloe vera, vitamin C/E, natural oils
- neutral: water, common safe emulsifiers, preservatives in safe amounts
- warn: fragrance/parfum, mineral oil, silicones, high alcohol content, PEGs
- bad: parabens, SLS/SLES, formaldehyde releasers, phthalates, coal tar, lead/heavy metals

Score guide:
- 1-3: multiple harmful chemicals, not safe for regular use
- 4-6: some concerning ingredients, use with caution
- 7-10: clean formula, safe for regular use

Always include ALL visible ingredients.`;

// ── Types ─────────────────────────────────────────────────────────────────────
interface AnalysisResult {
  scanType: "food" | "cosmetic";
  productName: string;
  score: number;
  verdict: string;
  ingredients: Array<{
    name: string;
    status: "good" | "warn" | "bad" | "neutral";
    description: string;
  }>;
  nutrients?: {
    sugar: { value: string; percentOfDaily: number };
    sodium: { value: string; percentOfDaily: number };
    additives: number;
  };
  concerns?: {
    parabens: { count: number; label: string };
    sulfates: { count: number; label: string };
    alcohols: { count: number; label: string };
  };
  productType?: string;
  tips: string[];
  aiProvider: "gemini" | "groq" | "openrouter";
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function getPrompt(scanType: string, productType?: string): string {
  if (scanType === "cosmetic") {
    return productType
      ? `${COSMETIC_PROMPT}\n\nThe user says this is a: ${productType}`
      : COSMETIC_PROMPT;
  }
  return FOOD_PROMPT;
}

function parseJSON(text: string): AnalysisResult {
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

// ── Gemini ────────────────────────────────────────────────────────────────────
async function analyzeWithGemini(
  base64Image: string,
  prompt: string
): Promise<AnalysisResult> {
  const res = await fetch(
    `${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: "image/jpeg", data: base64Image } },
            ],
          },
        ],
        generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Gemini error: ${err?.error?.message || res.statusText}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned empty response");

  const parsed = parseJSON(text);
  parsed.aiProvider = "gemini";
  return parsed;
}

// ── Groq ──────────────────────────────────────────────────────────────────────
async function analyzeWithGroq(
  base64Image: string,
  prompt: string
): Promise<AnalysisResult> {
  const res = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      temperature: 0.2,
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: { url: `data:image/jpeg;base64,${base64Image}` },
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Groq error: ${err?.error?.message || res.statusText}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Groq returned empty response");

  const parsed = parseJSON(text);
  parsed.aiProvider = "groq";
  return parsed;
}

// ── OpenRouter ────────────────────────────────────────────────────────────────
async function analyzeWithOpenRouter(
  base64Image: string,
  prompt: string
): Promise<AnalysisResult> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "LabelLens",
    },
    body: JSON.stringify({
      model: "meta-llama/llama-4-maverick:free",
      temperature: 0.2,
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: { url: `data:image/jpeg;base64,${base64Image}` },
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`OpenRouter error: ${err?.error?.message || res.statusText}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenRouter returned empty response");

  const parsed = parseJSON(text);
  parsed.aiProvider = "openrouter";
  return parsed;
}

// ── Route Handler ─────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { image, scanType, productType } = await req.json();

    if (!image) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const prompt = getPrompt(scanType || "food", productType);

    // 1st — Gemini
    try {
      const result = await analyzeWithGemini(image, prompt);
      return NextResponse.json(result);
    } catch (geminiError) {
      const msg = geminiError instanceof Error ? geminiError.message : "";
      if (msg.toLowerCase().includes("retry") || msg.includes("429")) {
        console.warn("Gemini rate limited, retrying after 5s...");
        await new Promise((r) => setTimeout(r, 5000));
        try {
          const result = await analyzeWithGemini(image, prompt);
          return NextResponse.json(result);
        } catch {
          console.warn("Gemini retry failed, moving to Groq");
        }
      } else {
        console.warn("Gemini failed, moving to Groq:", geminiError);
      }
    }

    // 2nd — Groq
    try {
      const result = await analyzeWithGroq(image, prompt);
      return NextResponse.json(result);
    } catch (groqError) {
      console.warn("Groq failed, moving to OpenRouter:", groqError);
    }

    // 3rd — OpenRouter
    try {
      const result = await analyzeWithOpenRouter(image, prompt);
      return NextResponse.json(result);
    } catch (openRouterError) {
      console.error("All 3 providers failed:", openRouterError);
      throw new Error("All AI providers failed. Try again in a moment.");
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}