"use client";

import { useRef } from "react";
import type { ScanType } from "../type";

interface ScannerProps {
  image: string | null;
  setImage: (img: string | null) => void;
  onAnalyze: (base64: string) => void;
  loading: boolean;
  loadingStage: string;
  onReset: () => void;
  scanType: ScanType;
  disableAnalyze?: boolean;
}

export default function Scanner({
  image,
  setImage,
  onAnalyze,
  loading,
  loadingStage,
  onReset,
  scanType,
  disableAnalyze = false,
}: ScannerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0];
  if (!file) return;
  compressImage(file).then((compressed) => setImage(compressed));
}

function handleDrop(e: React.DragEvent) {
  e.preventDefault();
  const file = e.dataTransfer.files?.[0];
  if (!file || !file.type.startsWith("image/")) return;
  compressImage(file).then((compressed) => setImage(compressed));
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");

        // Max 1024px on longest side
        const MAX = 1024;
        let { width, height } = img;
        if (width > height && width > MAX) {
          height = (height * MAX) / width;
          width = MAX;
        } else if (height > width && height > MAX) {
          width = (width * MAX) / height;
          height = MAX;
        } else if (width > MAX) {
          width = MAX;
          height = MAX;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, width, height);

        // Compress to JPEG at 85% quality
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

  function handleAnalyzeClick() {
    if (!image || disableAnalyze) return;
    const base64 = image.split(",")[1];
    onAnalyze(base64);
  }

  const dropzoneLabel =
    scanType === "food"
      ? "Drop your food label photo here"
      : "Drop your product label photo here";

  const dropzoneSub =
    scanType === "food"
      ? "Ingredients list, nutrition facts, or full packaging"
      : "Ingredients list or full product packaging";

  // ── Loading ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="text-center py-16">
        <div
          className="w-10 h-10 rounded-full mx-auto mb-4"
          style={{
            border: "2.5px solid #1f1f1f",
            borderTopColor: "#1d9e75",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p className="text-sm font-medium mb-1" style={{ color: "#e0e0e0" }}>
          {loadingStage}
        </p>
        <p
          className="text-xs"
          style={{ color: "#555", fontFamily: "Space Mono, monospace" }}
        >
          powered by Gemini · Groq · OpenRouter
        </p>
      </div>
    );
  }

  // ── Dropzone ──────────────────────────────────────────────
  if (!image) {
    return (
      <div>
        <div
          className="rounded-2xl p-10 text-center cursor-pointer transition-all"
          style={{ border: "1.5px dashed #2a2a2a", background: "#111" }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          {/* Icon */}
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: "#0f2a1f" }}
          >
            {scanType === "food" ? (
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path
                  d="M14 4C9.6 4 6 7.6 6 12c0 5 4 10 8 13 4-3 8-8 8-13 0-4.4-3.6-8-8-8z"
                  stroke="#1d9e75"
                  strokeWidth="1.6"
                  fill="rgba(29,158,117,0.1)"
                />
                <circle cx="14" cy="12" r="3" fill="#1d9e75" />
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect
                  x="9"
                  y="2"
                  width="10"
                  height="16"
                  rx="5"
                  stroke="#1d9e75"
                  strokeWidth="1.6"
                  fill="rgba(29,158,117,0.1)"
                />
                <path
                  d="M9 15c0 2.8 2.2 5 5 5s5-2.2 5-5"
                  stroke="#1d9e75"
                  strokeWidth="1.6"
                />
                <path
                  d="M14 20v5"
                  stroke="#1d9e75"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M11 25h6"
                  stroke="#1d9e75"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>

          <p className="font-medium mb-1" style={{ color: "#e0e0e0" }}>
            {dropzoneLabel}
          </p>
          <p className="text-sm mb-6" style={{ color: "#555" }}>
            {dropzoneSub}
          </p>

          {/* Buttons */}
          <div
            className="flex gap-3 justify-center flex-wrap"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => cameraRef.current?.click()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium"
              style={{
                background: "#1d9e75",
                color: "#fff",
                border: "none",
                cursor: "pointer",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect
                  x="1"
                  y="4"
                  width="14"
                  height="10"
                  rx="2"
                  stroke="white"
                  strokeWidth="1.2"
                />
                <circle cx="8" cy="9" r="2.5" stroke="white" strokeWidth="1.2" />
                <path
                  d="M5 4l1-2h4l1 2"
                  stroke="white"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
              Open Camera
            </button>

            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium"
              style={{
                background: "transparent",
                color: "#e0e0e0",
                border: "0.5px solid #333",
                cursor: "pointer",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect
                  x="2"
                  y="2"
                  width="12"
                  height="12"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M5 9l2-2 2 2 2-3"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Upload Photo
            </button>
          </div>
        </div>

        {/* Pills */}
        <div className="flex gap-2 justify-center flex-wrap mt-5">
          {(scanType === "food"
            ? ["no login needed", "any packaged food", "instant results"]
            : ["no login needed", "any cosmetic product", "skin & hair safety"]
          ).map((t) => (
            <span
              key={t}
              className="text-xs px-3 py-1 rounded-full"
              style={{
                border: "0.5px solid #222",
                color: "#555",
                fontFamily: "Space Mono, monospace",
              }}
            >
              {t}
            </span>
          ))}
        </div>

        {/* Hidden inputs */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
        />
      </div>
    );
  }

  // ── Preview ───────────────────────────────────────────────
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span
          className="text-xs"
          style={{ color: "#555", fontFamily: "Space Mono, monospace" }}
        >
          SELECTED IMAGE
        </span>
        <button
          onClick={onReset}
          className="text-xs"
          style={{
            color: "#1d9e75",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          Remove
        </button>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt="Product label preview"
        className="w-full rounded-2xl object-contain"
        style={{
          maxHeight: "280px",
          border: "0.5px solid #1f1f1f",
          background: "#111",
        }}
      />

      {/* Disabled state hint for cosmetics */}
      {disableAnalyze && (
        <p
          className="text-xs text-center mt-2"
          style={{ color: "#ef9f27" }}
        >
          ⚠ Please enter the product type above before analyzing
        </p>
      )}

      <button
        onClick={handleAnalyzeClick}
        disabled={disableAnalyze}
        className="w-full mt-3 py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
        style={{
          background: disableAnalyze ? "#1a1a1a" : "#1d9e75",
          color: disableAnalyze ? "#444" : "#fff",
          border: disableAnalyze ? "0.5px solid #2a2a2a" : "none",
          cursor: disableAnalyze ? "not-allowed" : "pointer",
        }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.3" />
          <path
            d="M6 9h6M9 6v6"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
        {scanType === "food" ? "Analyze Ingredients" : "Analyze Product"}
      </button>

      {/* Hidden inputs */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
      />
    </div>
  );
}