export type OutputFormat = "pdf" | "jpg" | "png" | "webp" | "zip";

export type PaperSize = "a4" | "letter" | "f4" | "fit";

export type Orientation = "portrait" | "landscape";

export type QualityLevel = "low" | "medium" | "high";

export type MarginSize = "none" | "small" | "large";

export interface UploadedImage {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
}

export interface ConversionSettings {
  paperSize: PaperSize;
  orientation: Orientation;
  quality: QualityLevel;
  margin: MarginSize;
}

export interface ConversionResult {
  blob: Blob;
  filename: string;
  format: OutputFormat;
  fileCount: number;
  totalSize: number;
}
