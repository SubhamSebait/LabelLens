export default function Header() {
  return (
    <header
      className="flex items-center justify-between px-6 py-4"
      style={{ borderBottom: "0.5px solid #1f1f1f" }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "#1d9e75" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 2v12M3 5h10M2 8h12M3 11h10"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <span
          className="text-lg font-bold tracking-tight"
          style={{ fontFamily: "Space Mono, monospace" }}
        >
          Label<span style={{ color: "#1d9e75" }}>Lens</span>
        </span>
      </div>

      <span
        className="text-xs px-2 py-1 rounded-full"
        style={{
          background: "#111",
          border: "0.5px solid #333",
          color: "#666",
          fontFamily: "Space Mono, monospace",
        }}
      >
        BETA
      </span>
    </header>
  );
}