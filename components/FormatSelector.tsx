"use client";

import { FileText, FileImage, FolderArchive, Check } from "lucide-react";
import type { OutputFormat } from "@/types/converter";

interface FormatSelectorProps {
  selected: OutputFormat;
  onChange: (format: OutputFormat) => void;
  disabled?: boolean;
}

const FORMAT_OPTIONS: {
  id: OutputFormat;
  label: string;
  desc: string;
  icon: typeof FileText;
  accent: string;
}[] = [
  {
    id: "pdf",
    label: "PDF",
    desc: "Dokumen siap cetak",
    icon: FileText,
    accent: "text-rose-400",
  },
  {
    id: "jpg",
    label: "JPG",
    desc: "Ukuran ringan",
    icon: FileImage,
    accent: "text-emerald-400",
  },
  {
    id: "png",
    label: "PNG",
    desc: "Kualitas lossless",
    icon: FileImage,
    accent: "text-sky-400",
  },
  {
    id: "webp",
    label: "WEBP",
    desc: "Modern & hemat",
    icon: FileImage,
    accent: "text-purple-400",
  },
  {
    id: "zip",
    label: "ZIP",
    desc: "Gabung banyak file",
    icon: FolderArchive,
    accent: "text-amber-400",
  },
];

export default function FormatSelector({
  selected,
  onChange,
  disabled = false,
}: FormatSelectorProps) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <label className="text-sm font-semibold text-white">
          Pilih Format Output
        </label>
        <span className="text-xs text-slate-400">
          Klik salah satu format tujuan
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {FORMAT_OPTIONS.map((item) => {
          const Icon = item.icon;
          const isSelected = selected === item.id;

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(item.id)}
              className={`group relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                isSelected
                  ? "border-blue-500 bg-blue-500/15 shadow-[0_0_20px_rgba(59,130,246,0.35)]"
                  : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
              } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
            >
              {isSelected && (
                <span className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-white">
                  <Check className="h-3 w-3" />
                </span>
              )}
              <Icon className={`mb-2 h-6 w-6 ${item.accent}`} />
              <span className="text-sm font-bold text-white">{item.label}</span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                {item.desc}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
