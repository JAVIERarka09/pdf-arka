"use client";

import { useEffect, useRef, useState } from "react";
import { removeBackground } from "@imgly/background-removal";
import { jsPDF } from "jspdf";
import {
  Download,
  FileText,
  Loader2,
  Move,
  Palette,
  Sparkles,
  UploadCloud,
  ZoomIn,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { downloadBlob } from "@/lib/converter";

type BgPreset = {
  id: string;
  label: string;
  color: string;
};

type PhotoRatio = "2x3" | "3x4" | "4x6" | "asli";

const BG_PRESETS: BgPreset[] = [
  { id: "merah", label: "Merah", color: "#FF0000" },
  { id: "biru", label: "Biru", color: "#0000FF" },
  { id: "putih", label: "Putih", color: "#FFFFFF" },
  { id: "abu", label: "Abu-abu", color: "#94A3B8" },
];

const RATIO_DIMENSIONS_MM: Record<Exclude<PhotoRatio, "asli">, [number, number]> = {
  "2x3": [20, 30],
  "3x4": [30, 40],
  "4x6": [40, 60],
};

export default function GantiBackgroundPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [foregroundImg, setForegroundImg] = useState<HTMLImageElement | null>(
    null
  );
  const [fileName, setFileName] = useState<string>("pas-foto");
  const [selectedColor, setSelectedColor] = useState<string>("#FF0000");
  const [ratio, setRatio] = useState<PhotoRatio>("3x4");
  const [zoom, setZoom] = useState<number>(1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [aiProgress, setAiProgress] = useState<number>(0);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleFileSelect = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) return;

    if (originalUrl) URL.revokeObjectURL(originalUrl);
    const previewUrl = URL.createObjectURL(file);
    setOriginalUrl(previewUrl);
    setForegroundImg(null);
    setAiError(null);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);

    const dot = file.name.lastIndexOf(".");
    setFileName(dot > 0 ? file.name.slice(0, dot) : file.name);

    setIsRemovingBg(true);
    setAiProgress(5);

    try {
      const resultBlob = await removeBackground(file, {
        progress: (_key, current, total) => {
          if (total > 0) {
            setAiProgress(Math.min(99, Math.round((current / total) * 100)));
          }
        },
      });

      const fgUrl = URL.createObjectURL(resultBlob);
      const img = new Image();
      img.onload = () => {
        setForegroundImg(img);
        setAiProgress(100);
        setIsRemovingBg(false);
      };
      img.onerror = () => {
        setAiError("Gagal memuat hasil penghapusan background.");
        setIsRemovingBg(false);
      };
      img.src = fgUrl;
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal menghapus background dengan AI.";
      setAiError(msg);
      setIsRemovingBg(false);
    }
  };

  // Realtime Canvas render whenever foreground, color, ratio, zoom, or offset changes
  useEffect(() => {
    if (!foregroundImg || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseWidth = 600;
    let targetW = baseWidth;
    let targetH = Math.round(
      (foregroundImg.naturalHeight / foregroundImg.naturalWidth) * baseWidth
    );

    if (ratio === "2x3" || ratio === "3x4" || ratio === "4x6") {
      const [wMm, hMm] = RATIO_DIMENSIONS_MM[ratio];
      targetW = 600;
      targetH = Math.round((hMm / wMm) * targetW);
    }

    canvas.width = targetW;
    canvas.height = targetH;

    // 1. Fill background color
    ctx.fillStyle = selectedColor;
    ctx.fillRect(0, 0, targetW, targetH);

    // 2. Draw foreground centered & scaled with manual zoom + pan
    const coverScale = Math.max(
      targetW / foregroundImg.naturalWidth,
      targetH / foregroundImg.naturalHeight
    );
    const finalScale = coverScale * zoom;
    const drawW = foregroundImg.naturalWidth * finalScale;
    const drawH = foregroundImg.naturalHeight * finalScale;
    const drawX = (targetW - drawW) / 2 + offsetX;
    const drawY = (targetH - drawH) / 2 + offsetY;

    ctx.drawImage(foregroundImg, drawX, drawY, drawW, drawH);
  }, [foregroundImg, selectedColor, ratio, zoom, offsetX, offsetY]);

  const handleDownloadJpg = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob(
      (blob) => {
        if (!blob) return;
        downloadBlob(blob, `${fileName}-${ratio}.jpg`);
      },
      "image/jpeg",
      0.95
    );
  };

  const handleDownloadPdf = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.95);

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageW = 210;
    const pageH = 297;
    const [photoW, photoH] =
      ratio === "asli" ? [60, 80] : RATIO_DIMENSIONS_MM[ratio];

    const gap = 8;
    const cols = Math.max(1, Math.floor((pageW - 20 + gap) / (photoW + gap)));
    const rows = Math.max(1, Math.floor((pageH - 20 + gap) / (photoH + gap)));

    const totalGridW = cols * photoW + (cols - 1) * gap;
    const startX = (pageW - totalGridW) / 2;
    const startY = 15;

    let count = 0;
    const maxPhotos = ratio === "3x4" ? 8 : cols * rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (count >= maxPhotos) break;
        const x = startX + c * (photoW + gap);
        const y = startY + r * (photoH + gap);

        doc.addImage(dataUrl, "JPEG", x, y, photoW, photoH);

        // Draw dashed cut-line border around each pas foto
        doc.setDrawColor(160, 160, 160);
        doc.setLineWidth(0.2);
        doc.rect(x, y, photoW, photoH);
        count++;
      }
    }

    const blob = doc.output("blob");
    downloadBlob(blob, `${fileName}-cetak-A4.pdf`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1120] text-slate-100">
      <Header />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>AI Background Removal • 100% di Browser</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white sm:text-5xl">
            Ganti Background Foto Jadi{" "}
            <span className="text-rose-400">Merah</span> &amp;{" "}
            <span className="text-blue-400">Biru</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
            Hapus background foto otomatis dengan AI di browser, pilih warna
            merah/biru formal, atur posisi &amp; ukuran pas foto, lalu unduh JPG
            atau PDF siap cetak A4.
          </p>
        </div>

        {/* Main Workspace */}
        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-white/10 bg-[#0F172A]/85 p-5 shadow-2xl sm:p-8 lg:grid-cols-12">
          {/* Left: Preview & Upload */}
          <div className="space-y-4 lg:col-span-7">
            {!originalUrl ? (
              <div
                onClick={() => inputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-600/70 bg-white/[0.02] px-6 py-16 text-center transition-colors hover:border-blue-500/60 hover:bg-white/[0.04]"
              >
                <UploadCloud className="mb-4 h-12 w-12 text-blue-400" />
                <p className="text-base font-semibold text-white">
                  Upload 1 Foto Formal Anda
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Background lama akan dihapus otomatis oleh AI di browser
                </p>
                <button
                  type="button"
                  className="mt-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Pilih Foto
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {isRemovingBg && (
                  <div className="space-y-2 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
                    <div className="flex items-center justify-between text-xs font-medium text-blue-200 sm:text-sm">
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                        AI sedang menghapus background...
                      </span>
                      <span>{aiProgress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-200"
                        style={{ width: `${aiProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {aiError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                    {aiError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-slate-900 p-3">
                    <p className="mb-2 text-xs font-semibold text-slate-400">
                      Foto Asli
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={originalUrl}
                      alt="Foto Asli"
                      className="aspect-[3/4] w-full rounded-lg object-cover"
                    />
                  </div>
                  <div className="rounded-xl border border-blue-500/30 bg-slate-900 p-3">
                    <p className="mb-2 text-xs font-semibold text-blue-300">
                      Hasil Background Baru
                    </p>
                    <canvas
                      ref={canvasRef}
                      className="w-full rounded-lg object-contain"
                    />
                  </div>
                </div>
              </div>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                handleFileSelect(e.target.files?.[0]);
                e.target.value = "";
              }}
              className="hidden"
            />

            {originalUrl && (
              <button
                type="button"
                disabled={isRemovingBg}
                onClick={() => inputRef.current?.click()}
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10 disabled:opacity-50"
              >
                Ganti Foto Lain
              </button>
            )}
          </div>

          {/* Right: Controls */}
          <div className="flex flex-col justify-between space-y-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5 lg:col-span-5">
            <div className="space-y-5">
              <div>
                <label className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-white">
                  <Palette className="h-4 w-4 text-blue-400" />
                  Pilih Warna Background
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {BG_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedColor(preset.color)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                        selectedColor.toLowerCase() ===
                        preset.color.toLowerCase()
                          ? "border-blue-500 bg-blue-500/15 text-white"
                          : "border-white/10 bg-slate-900 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-white/20"
                        style={{ backgroundColor: preset.color }}
                      />
                      {preset.label}
                    </button>
                  ))}
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-white/25">
                    <input
                      type="color"
                      value={selectedColor}
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="h-4 w-4 cursor-pointer bg-transparent"
                    />
                    Custom
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-white">
                  Ukuran Pas Foto
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(["2x3", "3x4", "4x6", "asli"] as PhotoRatio[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRatio(r)}
                      className={`rounded-lg border py-2 text-xs font-semibold uppercase ${
                        ratio === r
                          ? "border-blue-500 bg-blue-500/20 text-blue-300"
                          : "border-white/10 bg-slate-900 text-slate-400"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Manual Zoom & Pan */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-slate-900/60 p-3.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <ZoomIn className="h-3.5 w-3.5 text-blue-400" />
                    Zoom ({Math.round(zoom * 100)}%)
                  </span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={2}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />

                <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Move className="h-3.5 w-3.5 text-blue-400" />
                    Geser Horizontal
                  </span>
                  <span>{offsetX}px</span>
                </div>
                <input
                  type="range"
                  min={-150}
                  max={150}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />

                <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Move className="h-3.5 w-3.5 text-blue-400" />
                    Geser Vertikal
                  </span>
                  <span>{offsetY}px</span>
                </div>
                <input
                  type="range"
                  min={-150}
                  max={150}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>

            <div className="space-y-2.5 border-t border-white/10 pt-4">
              <button
                type="button"
                disabled={!foregroundImg || isRemovingBg}
                onClick={handleDownloadJpg}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Unduh JPG
              </button>
              <button
                type="button"
                disabled={!foregroundImg || isRemovingBg}
                onClick={handleDownloadPdf}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:from-blue-500 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileText className="h-4 w-4" />
                Unduh &amp; Jadi PDF (A4 Siap Cetak)
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
