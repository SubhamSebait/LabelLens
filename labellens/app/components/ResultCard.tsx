"use client";

import type { AnalysisResult, FoodResult, CosmeticResult } from "../type";

interface ResultCardProps {
  result: AnalysisResult;
  onReset: () => void;
}

const STATUS_COLORS = {
  good: "#1d9e75",
  warn: "#ef9f27",
  bad: "#e24b4a",
  neutral: "#444",
};

function scoreColor(score: number) {
  if (score <= 3) return "#e24b4a";
  if (score <= 6) return "#ef9f27";
  return "#1d9e75";
}

function scoreLabel(score: number) {
  if (score <= 3) return "Bad";
  if (score <= 6) return "Average";
  return "Good";
}

function ScoreRing({ score }: { score: number }) {
  const radius = 27;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 10) * circumference;
  const color = scoreColor(score);

  return (
    <svg width="72" height="72" viewBox="0 0 64 64" className="flex-shrink-0">
      <circle
        cx="32" cy="32" r={radius}
        fill="none" stroke="#1f1f1f" strokeWidth="5"
      />
      <circle
        cx="32" cy="32" r={radius}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 32 32)"
      />
      <text
        x="32" y="29"
        textAnchor="middle"
        fontSize="13" fontWeight="700"
        fill={color}
        fontFamily="Space Mono, monospace"
      >
        {score}/10
      </text>
      <text
        x="32" y="40"
        textAnchor="middle"
        fontSize="7"
        fill={color}
        fontFamily="Space Mono, monospace"
      >
        {scoreLabel(score)}
      </text>
    </svg>
  );
}

function IngredientList({ ingredients }: { ingredients: AnalysisResult["ingredients"] }) {
  return (
    <div className="px-5 py-4" style={{ borderBottom: "0.5px solid #1f1f1f" }}>
      <p
        className="text-xs mb-3 tracking-widest"
        style={{ color: "#555", fontFamily: "Space Mono, monospace" }}
      >
        INGREDIENT BREAKDOWN
      </p>

      <div>
        {ingredients.map((ing, i) => (
          <div
            key={i}
            className="flex items-center gap-3 py-2.5"
            style={{
              borderBottom:
                i < ingredients.length - 1 ? "0.5px solid #151515" : "none",
            }}
          >
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: STATUS_COLORS[ing.status] }}
            />
            <span
              className="flex-1 text-sm font-medium"
              style={{ color: "#e0e0e0" }}
            >
              {ing.name}
            </span>
            <span
              className="text-xs text-right"
              style={{ color: "#555", maxWidth: "180px" }}
            >
              {ing.description}
            </span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div
        className="flex gap-4 mt-3 pt-3"
        style={{ borderTop: "0.5px solid #151515" }}
      >
        {[
          { label: "Safe", color: "#1d9e75" },
          { label: "Caution", color: "#ef9f27" },
          { label: "Avoid", color: "#e24b4a" },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
            <span className="text-xs" style={{ color: "#444" }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Food stats bar ────────────────────────────────────────────────────────────
function FoodStats({ result }: { result: FoodResult }) {
  const { nutrients } = result;

  const sugarColor =
    nutrients.sugar.percentOfDaily > 60 ? "#e24b4a" : "#ef9f27";
  const sodiumColor =
    nutrients.sodium.percentOfDaily > 50 ? "#ef9f27" : "#1d9e75";
  const addColor =
    nutrients.additives === 0
      ? "#1d9e75"
      : nutrients.additives <= 2
      ? "#ef9f27"
      : "#e24b4a";

  return (
    <div
      className="grid grid-cols-3 gap-4 px-5 py-4"
      style={{ borderBottom: "0.5px solid #1f1f1f", background: "#0d0d0d" }}
    >
      {/* Sugar */}
      <div className="text-center">
        <div
          className="text-base font-bold mb-0.5"
          style={{ fontFamily: "Space Mono, monospace", color: "#e0e0e0" }}
        >
          {nutrients.sugar.value}
        </div>
        <div className="text-xs mb-1.5" style={{ color: "#555" }}>Sugar</div>
        <div className="h-1 rounded-full" style={{ background: "#1f1f1f" }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.min(nutrients.sugar.percentOfDaily, 100)}%`,
              background: sugarColor,
              transition: "width 0.7s ease",
            }}
          />
        </div>
        <div
          className="text-xs mt-1"
          style={{ color: "#444", fontFamily: "Space Mono, monospace" }}
        >
          {nutrients.sugar.percentOfDaily}% DV
        </div>
      </div>

      {/* Sodium */}
      <div className="text-center">
        <div
          className="text-base font-bold mb-0.5"
          style={{ fontFamily: "Space Mono, monospace", color: "#e0e0e0" }}
        >
          {nutrients.sodium.value}
        </div>
        <div className="text-xs mb-1.5" style={{ color: "#555" }}>Sodium</div>
        <div className="h-1 rounded-full" style={{ background: "#1f1f1f" }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.min(nutrients.sodium.percentOfDaily, 100)}%`,
              background: sodiumColor,
              transition: "width 0.7s ease",
            }}
          />
        </div>
        <div
          className="text-xs mt-1"
          style={{ color: "#444", fontFamily: "Space Mono, monospace" }}
        >
          {nutrients.sodium.percentOfDaily}% DV
        </div>
      </div>

      {/* Additives */}
      <div className="text-center">
        <div
          className="text-base font-bold mb-0.5"
          style={{ fontFamily: "Space Mono, monospace", color: addColor }}
        >
          {nutrients.additives}
        </div>
        <div className="text-xs mb-1.5" style={{ color: "#555" }}>Additives</div>
        <div className="h-1 rounded-full" style={{ background: "#1f1f1f" }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.min(nutrients.additives * 25, 100)}%`,
              background: addColor,
            }}
          />
        </div>
        <div
          className="text-xs mt-1"
          style={{ color: "#444", fontFamily: "Space Mono, monospace" }}
        >
          flagged
        </div>
      </div>
    </div>
  );
}

// ── Cosmetic stats bar ────────────────────────────────────────────────────────
function CosmeticStats({ result }: { result: CosmeticResult }) {
  const { concerns } = result;

  const statColor = (count: number) =>
    count === 0 ? "#1d9e75" : count <= 1 ? "#ef9f27" : "#e24b4a";

  const stats = [
    { key: "parabens", label: "Parabens", data: concerns.parabens },
    { key: "sulfates", label: "Sulfates", data: concerns.sulfates },
    { key: "alcohols", label: "Alcohols", data: concerns.alcohols },
  ];

  return (
    <div
      className="px-5 py-4"
      style={{ borderBottom: "0.5px solid #1f1f1f", background: "#0d0d0d" }}
    >
      <p
        className="text-xs mb-3 tracking-widest"
        style={{ color: "#555", fontFamily: "Space Mono, monospace" }}
      >
        CHEMICAL CONCERNS
      </p>

      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ key, label, data }) => (
          <div key={key} className="text-center">
            <div
              className="text-base font-bold mb-0.5"
              style={{
                fontFamily: "Space Mono, monospace",
                color: statColor(data.count),
              }}
            >
              {data.count}
            </div>
            <div className="text-xs mb-1.5" style={{ color: "#555" }}>
              {label}
            </div>
            <div className="h-1 rounded-full" style={{ background: "#1f1f1f" }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(data.count * 33, 100)}%`,
                  background: statColor(data.count),
                  transition: "width 0.7s ease",
                }}
              />
            </div>
            <div
              className="text-xs mt-1 truncate"
              style={{
                color: "#444",
                fontFamily: "Space Mono, monospace",
                fontSize: "9px",
              }}
            >
              {data.count === 0 ? "none found" : data.label || "detected"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main ResultCard ───────────────────────────────────────────────────────────
export default function ResultCard({ result, onReset }: ResultCardProps) {
  const isFood = result.scanType === "food";
  const foodResult = isFood ? (result as FoodResult) : null;
  const cosmeticResult = !isFood ? (result as CosmeticResult) : null;

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ border: "0.5px solid #1f1f1f" }}
    >
      {/* Score + name */}
      <div
        className="flex items-center gap-4 p-5"
        style={{ borderBottom: "0.5px solid #1f1f1f", background: "#111" }}
      >
        <ScoreRing score={result.score} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p
              className="font-semibold text-base truncate"
              style={{ color: "#f0f0f0" }}
            >
              {result.productName}
            </p>
            {cosmeticResult?.productType && (
              <span
                className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                style={{
                  background: "#0f2a1f",
                  border: "0.5px solid #1d9e75",
                  color: "#1d9e75",
                  fontFamily: "Space Mono, monospace",
                }}
              >
                {cosmeticResult.productType}
              </span>
            )}
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "#888" }}>
            {result.verdict}
          </p>
        </div>
      </div>

      {/* Ingredient breakdown */}
      <IngredientList ingredients={result.ingredients} />

      {/* Stats — food or cosmetic */}
      {foodResult && <FoodStats result={foodResult} />}
      {cosmeticResult && <CosmeticStats result={cosmeticResult} />}

      {/* Health / Safety tips */}
      {result.tips.length > 0 && (
        <div
          className="px-5 py-4"
          style={{ borderBottom: "0.5px solid #1f1f1f" }}
        >
          <p
            className="text-xs mb-3 tracking-widest"
            style={{ color: "#555", fontFamily: "Space Mono, monospace" }}
          >
            {isFood ? "HEALTH TIPS" : "SAFETY TIPS"}
          </p>
          <div className="space-y-2">
            {result.tips.map((tip, i) => (
              <div
                key={i}
                className="flex items-start gap-2 text-sm"
                style={{ color: "#888" }}
              >
                <span style={{ color: "#1d9e75", flexShrink: 0 }}>→</span>
                <span className="leading-relaxed">{tip}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div
        className="flex items-center justify-between px-5 py-3"
        style={{ background: "#0d0d0d" }}
      >
        <span
          className="text-xs"
          style={{ color: "#333", fontFamily: "Space Mono, monospace" }}
        >
          via{" "}
          {result.aiProvider === "gemini"
            ? "Gemini"
            : result.aiProvider === "groq"
            ? "Groq · LLaMA"
            : "OpenRouter · LLaMA"}
        </span>
        <button
          onClick={onReset}
          className="px-4 py-2 rounded-lg text-sm font-medium"
          style={{
            background: "#1d9e75",
            color: "#fff",
            border: "none",
            cursor: "pointer",
          }}
        >
          Scan another
        </button>
      </div>
    </div>
  );
}