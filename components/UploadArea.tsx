"use client";

import { useRef, useState } from "react";
import {
  UploadCloud,
  X,
  GripVertical,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ImagePlus,
} from "lucide-react";
import type { UploadedImage } from "@/types/converter";
import { formatBytes } from "@/lib/converter";

interface UploadAreaProps {
  images: UploadedImage[];
  error: string | null;
  onFilesAdded: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onClearError: () => void;
  disabled?: boolean;
}

export default function UploadArea({
  images,
  error,
  onFilesAdded,
  onRemove,
  onReorder,
  onClearError,
  disabled = false,
}: UploadAreaProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleDropZone = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesAdded(e.dataTransfer.files);
    }
  };

  const handleThumbDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleThumbDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleThumbDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      return;
    }
    onReorder(draggedIndex, targetIndex);
    setDraggedIndex(null);
  };

  return (
    <div className="space-y-4">
      {/* Error Alert */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-200">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onClearError}
            className="rounded p-1 text-rose-300 hover:bg-rose-500/20 hover:text-white"
            aria-label="Tutup pesan error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={handleDropZone}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all sm:py-12 ${
          isDraggingOver
            ? "border-blue-400 bg-blue-500/15 shadow-[0_0_30px_rgba(59,130,246,0.25)]"
            : "border-slate-600/70 bg-white/[0.02] hover:border-blue-500/60 hover:bg-white/[0.04]"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,.heic,.heif"
          disabled={disabled}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onFilesAdded(e.target.files);
              e.target.value = "";
            }
          }}
          className="hidden"
        />

        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 ring-1 ring-blue-400/30">
          <UploadCloud className="h-8 w-8 text-blue-400" />
        </div>

        <p className="text-base font-semibold text-white sm:text-lg">
          Seret &amp; Letakkan Foto di Sini
        </p>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">atau</p>

        <button
          type="button"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:from-blue-500 hover:to-purple-500"
        >
          <ImagePlus className="h-4 w-4" />
          Pilih Foto
        </button>

        <p className="mt-3 text-xs text-slate-400">
          JPG, PNG, WEBP, HEIC • Maks. 50MB per file
        </p>
      </div>

      {/* Preview Thumbnails Grid */}
      {images.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-white">
              {images.length} Foto Dipilih
            </p>
            <p className="text-xs text-slate-400">
              Seret foto untuk mengatur urutan halaman PDF
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {images.map((img, index) => (
              <div
                key={img.id}
                draggable={!disabled}
                onDragStart={() => handleThumbDragStart(index)}
                onDragOver={handleThumbDragOver}
                onDrop={() => handleThumbDrop(index)}
                className={`group relative flex flex-col overflow-hidden rounded-xl border bg-[#0F172A] transition-all ${
                  draggedIndex === index
                    ? "border-blue-500 opacity-50"
                    : "border-white/10 hover:border-blue-400/50"
                }`}
              >
                {/* Page Badge */}
                <span className="absolute top-2 left-2 z-10 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
                  #{index + 1}
                </span>

                {/* Remove Button */}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onRemove(img.id)}
                  className="absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-slate-200 transition-colors hover:bg-rose-600 hover:text-white"
                  aria-label={`Hapus ${img.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                {/* Thumbnail Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* File Info & Reorder Controls */}
                <div className="flex items-center justify-between gap-1.5 p-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-slate-200">
                      {img.name}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {formatBytes(img.size)}
                    </p>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={disabled || index === 0}
                      onClick={() => onReorder(index, index - 1)}
                      className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-30 sm:hidden"
                      aria-label="Geser ke kiri"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={disabled || index === images.length - 1}
                      onClick={() => onReorder(index, index + 1)}
                      className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-30 sm:hidden"
                      aria-label="Geser ke kanan"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <GripVertical className="hidden h-4 w-4 cursor-grab text-slate-500 sm:block" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
