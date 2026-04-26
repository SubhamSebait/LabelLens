export type ScanType = "food" | "cosmetic";

export interface Ingredient {
  name: string;
  status: "good" | "warn" | "bad" | "neutral";
  description: string;
}

export interface NutrientStat {
  value: string;
  percentOfDaily: number;
}

// ── Food specific ─────────────────────────────────────────
export interface FoodResult {
  scanType: "food";
  productName: string;
  score: number;
  verdict: string;
  ingredients: Ingredient[];
  nutrients: {
    sugar: NutrientStat;
    sodium: NutrientStat;
    additives: number;
  };
  tips: string[];
  aiProvider: "gemini" | "groq" | "openrouter";
}

// ── Cosmetic specific ─────────────────────────────────────
export interface CosmeticStat {
  count: number;
  label: string;
}

export interface CosmeticResult {
  scanType: "cosmetic";
  productName: string;
  productType: string;      // e.g. "lotion", "shampoo", "blush"
  score: number;
  verdict: string;
  ingredients: Ingredient[];
  concerns: {
    parabens: CosmeticStat;
    sulfates: CosmeticStat;
    alcohols: CosmeticStat;
  };
  tips: string[];
  aiProvider: "gemini" | "groq" | "openrouter";
}

export type AnalysisResult = FoodResult | CosmeticResult;