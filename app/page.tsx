"use client";

import { useCallback, useEffect, useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import UploadArea from "@/components/UploadArea";
import FormatSelector from "@/components/FormatSelector";
import Settings from "@/components/Settings";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import {
  downloadBlob,
  formatBytes,
  runConversion,
  validateImageFile,
} from "@/lib/converter";
import type {
  ConversionResult,
  ConversionSettings,
  OutputFormat,
  UploadedImage,
} from "@/types/converter";

const DEFAULT_SETTINGS: ConversionSettings = {
  paperSize: "a4",
  orientation: "portrait",
  quality: "high",
  margin: "small",
};

export default function Home() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("pdf");
  const [settings, setSettings] =
    useState<ConversionSettings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ConversionResult | null>(null);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilesAdded = useCallback((fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    const validItems: UploadedImage[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      const check = validateImageFile(file);
      if (!check.valid) {
        if (check.error) errors.push(check.error);
        continue;
      }

      validItems.push({
        id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
        file,
        previewUrl: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
      });
    }

    if (errors.length > 0) {
      setError(errors[0]);
    } else {
      setError(null);
    }

    if (validItems.length > 0) {
      setImages((prev) => [...prev, ...validItems]);
      setResult(null);
    }
  }, []);

  const handleRemoveImage = useCallback((id: string) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
    setResult(null);
  }, []);

  const handleReorder = useCallback((fromIndex: number, toIndex: number) => {
    setImages((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setResult(null);
  }, []);

  const handleConvert = async () => {
    if (images.length === 0) {
      setError("Silakan pilih minimal 1 foto terlebih dahulu.");
      return;
    }

    setError(null);
    setResult(null);
    setIsConverting(true);
    setProgress(0);

    try {
      const conversionResult = await runConversion(
        images,
        outputFormat,
        settings,
        (pct) => setProgress(pct)
      );
      setResult(conversionResult);
      downloadBlob(conversionResult.blob, conversionResult.filename);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengonversi foto.";
      setError(message);
    } finally {
      setIsConverting(false);
    }
  };

  const handleReset = () => {
    images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    setImages([]);
    setResult(null);
    setError(null);
    setProgress(0);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1120] text-slate-100">
      <Header />

      <main className="flex-1">
        <Hero />

        {/* Converter Workspace Card */}
        <section
          id="konverter"
          className="mx-auto max-w-5xl px-4 pb-12 sm:px-6 lg:px-8"
        >
          <div className="space-y-6 rounded-3xl border border-white/10 bg-[#0F172A]/85 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
            <UploadArea
              images={images}
              error={error}
              onFilesAdded={handleFilesAdded}
              onRemove={handleRemoveImage}
              onReorder={handleReorder}
              onClearError={() => setError(null)}
              disabled={isConverting}
            />

            <FormatSelector
              selected={outputFormat}
              onChange={(fmt) => {
                setOutputFormat(fmt);
                setResult(null);
              }}
              disabled={isConverting}
            />

            <Settings
              settings={settings}
              outputFormat={outputFormat}
              onChange={(next) => {
                setSettings(next);
                setResult(null);
              }}
              disabled={isConverting}
            />

            {/* Progress Bar */}
            {isConverting && (
              <div className="space-y-2 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
                <div className="flex items-center justify-between text-xs font-medium text-blue-200 sm:text-sm">
                  <span className="flex items-center gap-2">
                    <svg
                      className="h-4 w-4 animate-spin text-blue-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    Sedang mengonversi foto di browser...
                  </span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Result Banner */}
            {result && !isConverting && (
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="flex items-start gap-3">
                  <svg
                    className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                  <div>
                    <p className="text-sm font-bold text-white sm:text-base">
                      Konversi Berhasil!
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-200/80 sm:text-sm">
                      {result.filename} ({formatBytes(result.totalSize)}) •{" "}
                      {result.fileCount} foto diproses
                    </p>
                  </div>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
                  <button
                    type="button"
                    onClick={() => downloadBlob(result.blob, result.filename)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" x2="12" y1="15" y2="3" />
                    </svg>
                    Download Lagi
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                    Konversi Foto Lain
                  </button>
                </div>
              </div>
            )}

            {/* Convert CTA Button */}
            <button
              type="button"
              disabled={isConverting || images.length === 0}
              onClick={handleConvert}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4 text-base font-bold text-white shadow-xl shadow-blue-600/25 transition-all hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 hover:shadow-blue-500/40 disabled:cursor-not-allowed disabled:opacity-50 sm:text-lg"
            >
              {isConverting ? (
                <>
                  <svg
                    className="h-5 w-5 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  Memproses ({progress}%)...
                </>
              ) : (
                <>
                  Konversi Sekarang
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </section>

        <Features />
        <HowItWorks />
        <FAQ />
      </main>

      <Footer />
    </div>
  );
}
