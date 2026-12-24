"use client";

import type {
  ConversionSettings,
  MarginSize,
  Orientation,
  OutputFormat,
  PaperSize,
  QualityLevel,
} from "@/types/converter";

interface SettingsProps {
  settings: ConversionSettings;
  outputFormat: OutputFormat;
  onChange: (next: ConversionSettings) => void;
  disabled?: boolean;
}

export default function Settings({
  settings,
  outputFormat,
  onChange,
  disabled = false,
}: SettingsProps) {
  const isPdf = outputFormat === "pdf";

  const updateField = <K extends keyof ConversionSettings>(
    key: K,
    value: ConversionSettings[K]
  ) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
      <h3 className="mb-4 text-sm font-semibold text-white">
        Pengaturan Konversi
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Ukuran Kertas */}
        <div>
          <label
            htmlFor="paper-size"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Ukuran Kertas {isPdf ? "" : "(Khusus PDF)"}
          </label>
          <select
            id="paper-size"
            disabled={disabled || !isPdf}
            value={settings.paperSize}
            onChange={(e) =>
              updateField("paperSize", e.target.value as PaperSize)
            }
            className="w-full rounded-lg border border-white/15 bg-[#0F172A] px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="letter">Letter (216 × 279 mm)</option>
            <option value="f4">F4 (215 × 330 mm)</option>
            <option value="fit">Sesuai Foto</option>
          </select>
        </div>

        {/* Orientasi */}
        <div>
          <label
            htmlFor="orientation"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Orientasi {isPdf ? "" : "(Khusus PDF)"}
          </label>
          <select
            id="orientation"
            disabled={disabled || !isPdf || settings.paperSize === "fit"}
            value={settings.orientation}
            onChange={(e) =>
              updateField("orientation", e.target.value as Orientation)
            }
            className="w-full rounded-lg border border-white/15 bg-[#0F172A] px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="portrait">Portrait (Tegak)</option>
            <option value="landscape">Landscape (Mendatar)</option>
          </select>
        </div>

        {/* Kualitas */}
        <div>
          <label
            htmlFor="quality"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Kualitas Gambar
          </label>
          <select
            id="quality"
            disabled={disabled}
            value={settings.quality}
            onChange={(e) =>
              updateField("quality", e.target.value as QualityLevel)
            }
            className="w-full rounded-lg border border-white/15 bg-[#0F172A] px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="high">Tinggi (Jernih)</option>
            <option value="medium">Sedang (Seimbang)</option>
            <option value="low">Rendah (Ukuran Kecil)</option>
          </select>
        </div>

        {/* Margin */}
        <div>
          <label
            htmlFor="margin"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Margin {isPdf ? "" : "(Khusus PDF)"}
          </label>
          <select
            id="margin"
            disabled={disabled || !isPdf}
            value={settings.margin}
            onChange={(e) => updateField("margin", e.target.value as MarginSize)}
            className="w-full rounded-lg border border-white/15 bg-[#0F172A] px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="none">Tanpa Margin</option>
            <option value="small">Kecil (10 mm)</option>
            <option value="large">Besar (20 mm)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
