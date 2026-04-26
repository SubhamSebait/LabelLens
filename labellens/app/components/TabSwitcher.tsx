import type { ScanType } from "../type";

interface TabSwitcherProps {
  active: ScanType;
  onChange: (tab: ScanType) => void;
}

export default function TabSwitcher({ active, onChange }: TabSwitcherProps) {
  return (
    <div
      className="flex rounded-xl p-1 mb-5"
      style={{ background: "#111", border: "0.5px solid #1f1f1f" }}
    >
      {/* Food Tab */}
      <button
        onClick={() => onChange("food")}
        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all"
        style={{
          background: active === "food" ? "#1d9e75" : "transparent",
          color: active === "food" ? "#fff" : "#555",
          border: "none",
          cursor: "pointer",
          fontFamily: "DM Sans, sans-serif",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 2C5.8 2 4 3.8 4 6c0 2.5 2 5 4 7 2-2 4-4.5 4-7 0-2.2-1.8-4-4-4z"
            stroke="currentColor"
            strokeWidth="1.2"
            fill={active === "food" ? "rgba(255,255,255,0.2)" : "none"}
          />
          <circle
            cx="8"
            cy="6"
            r="1.5"
            fill="currentColor"
          />
        </svg>
        Food
      </button>

      {/* Cosmetics Tab */}
      <button
        onClick={() => onChange("cosmetic")}
        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all"
        style={{
          background: active === "cosmetic" ? "#1d9e75" : "transparent",
          color: active === "cosmetic" ? "#fff" : "#555",
          border: "none",
          cursor: "pointer",
          fontFamily: "DM Sans, sans-serif",
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect
            x="5"
            y="1"
            width="6"
            height="9"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.2"
            fill={active === "cosmetic" ? "rgba(255,255,255,0.2)" : "none"}
          />
          <path
            d="M5 8c0 1.7 1.3 3 3 3s3-1.3 3-3"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M8 11v3"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M6 14h4"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
        Cosmetics
      </button>
    </div>
  );
}