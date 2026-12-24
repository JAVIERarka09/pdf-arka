import imageCompression from "browser-image-compression";
import { jsPDF } from "jspdf";
import JSZip from "jszip";
import type {
  ConversionResult,
  ConversionSettings,
  MarginSize,
  OutputFormat,
  PaperSize,
  QualityLevel,
  UploadedImage,
} from "@/types/converter";

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

const ALLOWED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".heic",
  ".heif",
  ".bmp",
  ".gif",
];

const QUALITY_MAP: Record<QualityLevel, number> = {
  low: 0.5,
  medium: 0.78,
  high: 0.92,
};

const MARGIN_MM_MAP: Record<MarginSize, number> = {
  none: 0,
  small: 10,
  large: 20,
};

const PAPER_DIMENSIONS_MM: Record<Exclude<PaperSize, "fit">, [number, number]> = {
  a4: [210, 297],
  letter: [215.9, 279.4],
  f4: [215, 330],
};

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const isImageMime = file.type.startsWith("image/");

  if (!isImageMime && !hasAllowedExt) {
    return {
      valid: false,
      error: `File "${file.name}" bukan format gambar yang didukung (JPG, PNG, WEBP, HEIC).`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File "${file.name}" melebihi batas maksimal 50MB.`,
    };
  }

  return { valid: true };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

async function compressForQuality(
  file: File,
  quality: QualityLevel
): Promise<File> {
  if (quality === "high" && file.size < 2 * 1024 * 1024) {
    return file;
  }

  const maxSizeMB = quality === "low" ? 0.5 : quality === "medium" ? 1.5 : 4;
  const maxWidthOrHeight =
    quality === "low" ? 1280 : quality === "medium" ? 1920 : 3840;

  try {
    const compressed = await imageCompression(file, {
      maxSizeMB,
      maxWidthOrHeight,
      useWebWorker: true,
      initialQuality: QUALITY_MAP[quality],
    });
    return compressed;
  } catch {
    return file;
  }
}

function loadImageElement(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gagal memuat gambar untuk diproses."));
    };
    img.src = url;
  });
}

export async function convertImageViaCanvas(
  file: File,
  targetFormat: "jpg" | "png" | "webp",
  quality: QualityLevel
): Promise<Blob> {
  const compressed = await compressForQuality(file, quality);
  const img = await loadImageElement(compressed);

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser tidak mendukung Canvas 2D.");
  }

  if (targetFormat === "jpg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(img, 0, 0);

  const mimeType =
    targetFormat === "jpg"
      ? "image/jpeg"
      : targetFormat === "png"
      ? "image/png"
      : "image/webp";

  const qualityValue = QUALITY_MAP[quality];

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Gagal mengonversi gambar."));
          return;
        }
        resolve(blob);
      },
      mimeType,
      qualityValue
    );
  });
}

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Gagal membaca data gambar."));
    reader.readAsDataURL(blob);
  });
}

async function convertImagesToPdf(
  images: UploadedImage[],
  settings: ConversionSettings,
  onProgress: (percent: number) => void
): Promise<Blob> {
  const margin = MARGIN_MM_MAP[settings.margin];
  let doc: jsPDF | null = null;

  for (let i = 0; i < images.length; i++) {
    const item = images[i];
    const jpegBlob = await convertImageViaCanvas(
      item.file,
      "jpg",
      settings.quality
    );
    const img = await loadImageElement(jpegBlob);
    const dataUrl = await blobToDataURL(jpegBlob);

    const imgWidthPx = img.naturalWidth || img.width;
    const imgHeightPx = img.naturalHeight || img.height;

    let pageWidth: number;
    let pageHeight: number;
    let orientation: "portrait" | "landscape" = settings.orientation;

    if (settings.paperSize === "fit") {
      // Convert pixels to mm at 96 DPI (approx 0.264583 mm/px)
      const mmPerPx = 25.4 / 96;
      pageWidth = Math.max(50, imgWidthPx * mmPerPx + margin * 2);
      pageHeight = Math.max(50, imgHeightPx * mmPerPx + margin * 2);
      orientation = pageWidth > pageHeight ? "landscape" : "portrait";
    } else {
      const [baseW, baseH] = PAPER_DIMENSIONS_MM[settings.paperSize];
      if (orientation === "landscape") {
        pageWidth = Math.max(baseW, baseH);
        pageHeight = Math.min(baseW, baseH);
      } else {
        pageWidth = Math.min(baseW, baseH);
        pageHeight = Math.max(baseW, baseH);
      }
    }

    if (i === 0) {
      doc = new jsPDF({
        orientation,
        unit: "mm",
        format: [pageWidth, pageHeight],
        compress: true,
      });
    } else if (doc) {
      doc.addPage([pageWidth, pageHeight], orientation);
    }

    if (doc) {
      const printableW = Math.max(10, pageWidth - margin * 2);
      const printableH = Math.max(10, pageHeight - margin * 2);
      const ratio = Math.min(
        printableW / imgWidthPx,
        printableH / imgHeightPx
      );
      const drawW = imgWidthPx * ratio;
      const drawH = imgHeightPx * ratio;
      const x = margin + (printableW - drawW) / 2;
      const y = margin + (printableH - drawH) / 2;

      doc.addImage(dataUrl, "JPEG", x, y, drawW, drawH, undefined, "FAST");
    }

    onProgress(Math.round(((i + 1) / images.length) * 100));
  }

  if (!doc) {
    throw new Error("Tidak ada gambar untuk dikonversi.");
  }

  return doc.output("blob");
}

function getBaseName(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  return lastDot > 0 ? filename.slice(0, lastDot) : filename;
}

export async function runConversion(
  images: UploadedImage[],
  format: OutputFormat,
  settings: ConversionSettings,
  onProgress: (percent: number) => void
): Promise<ConversionResult> {
  if (images.length === 0) {
    throw new Error("Silakan unggah minimal 1 foto terlebih dahulu.");
  }

  onProgress(5);

  if (format === "pdf") {
    const pdfBlob = await convertImagesToPdf(images, settings, onProgress);
    const filename =
      images.length === 1
        ? `${getBaseName(images[0].name)}.pdf`
        : `FotoJadi-PDF-${Date.now()}.pdf`;

    return {
      blob: pdfBlob,
      filename,
      format,
      fileCount: images.length,
      totalSize: pdfBlob.size,
    };
  }

  if (format === "zip" || images.length > 1) {
    const zip = new JSZip();
    const targetImageFormat: "jpg" | "png" | "webp" =
      format === "zip" ? "jpg" : format;

    for (let i = 0; i < images.length; i++) {
      const item = images[i];
      const convertedBlob = await convertImageViaCanvas(
        item.file,
        targetImageFormat,
        settings.quality
      );
      const base = getBaseName(item.name);
      zip.file(`${i + 1}-${base}.${targetImageFormat}`, convertedBlob);
      onProgress(Math.round(((i + 1) / images.length) * 90));
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    onProgress(100);

    return {
      blob: zipBlob,
      filename: `FotoJadi-Hasil-${Date.now()}.zip`,
      format: "zip",
      fileCount: images.length,
      totalSize: zipBlob.size,
    };
  }

  // Single image conversion to jpg / png / webp
  const single = images[0];
  const convertedBlob = await convertImageViaCanvas(
    single.file,
    format,
    settings.quality
  );
  onProgress(100);

  return {
    blob: convertedBlob,
    filename: `${getBaseName(single.name)}.${format}`,
    format,
    fileCount: 1,
    totalSize: convertedBlob.size,
  };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
