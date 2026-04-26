"use client";

import { useState } from "react";
import Header from "./components/Header";
import TabSwitcher from "./components/TabSwitcher";
import Scanner from "./components/Scanner";
import ResultCard from "./components/ResultCard";
import type { AnalysisResult, ScanType } from "./type";

export default function Home() {
  const [scanType, setScanType] = useState<ScanType>("food");
  const [productType, setProductType] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStage, setLoadingStage] = useState("Scanning label...");

  const loadingStages =
    scanType === "food"
      ? [
          "Scanning label...",
          "Identifying ingredients...",
          "Flagging additives...",
          "Calculating health score...",
          "Writing your summary...",
        ]
      : [
          "Scanning label...",
          "Identifying ingredients...",
          "Checking for harmful chemicals...",
          "Calculating safety score...",
          "Writing your summary...",
        ];

  async function handleAnalyze(base64Image: string) {
    setLoading(true);
    setResult(null);
    setError(null);

    let stageIdx = 0;
    const stageInterval = setInterval(() => {
      stageIdx = (stageIdx + 1) % loadingStages.length;
      setLoadingStage(loadingStages[stageIdx]);
    }, 1200);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Image,
          scanType,
          productType: scanType === "cosmetic" ? productType : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Analysis failed");
      }

      setResult(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      clearInterval(stageInterval);
      setLoading(false);
    }
  }

  function handleReset() {
    setImage(null);
    setResult(null);
    setError(null);
    setLoading(false);
    setProductType("");
  }

  function handleTabChange(tab: ScanType) {
    setScanType(tab);
    setImage(null);
    setResult(null);
    setError(null);
    setProductType("");
  }

  return (
    <main className="min-h-screen" style={{ background: "#0a0a0a" }}>
      <Header />

      <div className="max-w-xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mb-4"
            style={{
              background: "#0f2a1f",
              border: "0.5px solid #1d9e75",
              color: "#1d9e75",
              fontFamily: "Space Mono, monospace",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "#1d9e75", animation: "pulse 2s infinite" }}
            />
            AI-powered · No login needed
          </div>

          <h1
            className="text-3xl font-bold mb-3 leading-tight"
            style={{
              fontFamily: "Space Mono, monospace",
              letterSpacing: "-1px",
            }}
          >
            Know what&apos;s{" "}
            <em
              style={{
                fontStyle: "italic",
                color: "#1d9e75",
                fontFamily: "DM Sans, sans-serif",
                fontWeight: 300,
              }}
            >
              actually
            </em>{" "}
            in your{" "}
            {scanType === "food" ? "food" : "products"}
          </h1>

          <p className="text-sm" style={{ color: "#888" }}>
            {scanType === "food"
              ? "Snap a food label. AI breaks down every ingredient and gives a health score out of 10."
              : "Snap a cosmetic label. AI checks every ingredient for skin and hair safety."}
          </p>
        </div>

        {/* Tab switcher */}
        {!result && (
          <TabSwitcher active={scanType} onChange={handleTabChange} />
        )}

        {/* Cosmetic product type input */}
        {!result && scanType === "cosmetic" && !loading && (
          <div className="mb-4">
            <label
              className="block text-xs mb-2"
              style={{
                color: "#555",
                fontFamily: "Space Mono, monospace",
                letterSpacing: "0.5px",
              }}
            >
              WHAT TYPE OF PRODUCT IS IT?
            </label>
            <input
              type="text"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              placeholder="e.g. lotion, shampoo, sunscreen, blush, toothpaste..."
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{
                background: "#111",
                border: "0.5px solid #2a2a2a",
                color: "#e0e0e0",
                fontFamily: "DM Sans, sans-serif",
              }}
              onFocus={(e) =>
                (e.target.style.border = "0.5px solid #1d9e75")
              }
              onBlur={(e) =>
                (e.target.style.border = "0.5px solid #2a2a2a")
              }
            />
          </div>
        )}

        {/* Scanner */}
        {!result && (
          <Scanner
            image={image}
            setImage={setImage}
            onAnalyze={handleAnalyze}
            loading={loading}
            loadingStage={loadingStage}
            onReset={handleReset}
            scanType={scanType}
            disableAnalyze={scanType === "cosmetic" && !productType.trim()}
          />
        )}

        {/* Error */}
        {error && (
          <div
            className="mt-4 p-4 rounded-xl text-sm text-center"
            style={{
              background: "#1a0a0a",
              border: "0.5px solid #7f1d1d",
              color: "#f87171",
            }}
          >
            {error}
            <button
              onClick={handleReset}
              className="block mx-auto mt-2 text-xs underline"
              style={{
                color: "#f87171",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
          </div>
        )}

        {/* Result */}
        {result && <ResultCard result={result} onReset={handleReset} />}
      </div>
    </main>
  );
}