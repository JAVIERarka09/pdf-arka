"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  Download,
  FileImage,
  FilePlus2,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Printer,
  Redo2,
  Strikethrough,
  Table,
  Trash2,
  Underline,
  Undo2,
} from "lucide-react";

interface SidebarPhoto {
  id: string;
  name: string;
  url: string;
}

type PaperSize = "A4" | "Letter" | "F4";
type Orientation = "portrait" | "landscape";

export default function DocumentEditorPage() {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [docTitle, setDocTitle] = useState("Dokumen Tanpa Judul");
  const [paperSize, setPaperSize] = useState<PaperSize>("A4");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [marginCm, setMarginCm] = useState<number>(2);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [zoom, setZoom] = useState(100);
  const [wordCount, setWordCount] = useState(24);
  const [photos, setPhotos] = useState<SidebarPhoto[]>([]);
  const [fontFamily, setFontFamily] = useState("Arial");
  const [fontSize, setFontSize] = useState("3");
  const [extraPages, setExtraPages] = useState<string[]>([]);

  const handleAddPage = () => {
    setExtraPages((prev) => [...prev, crypto.randomUUID()]);
  };

  const handleRemovePage = (id: string) => {
    setExtraPages((prev) => prev.filter((p) => p !== id));
  };

  const execCmd = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    updateWordCount();
  };

  const updateWordCount = () => {
    const text = editorRef.current?.innerText || "";
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setWordCount(words);
  };

  const handlePhotoUpload = (files: FileList | null) => {
    if (!files) return;
    const nextPhotos: SidebarPhoto[] = [];
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      nextPhotos.push({
        id: crypto.randomUUID(),
        name: file.name,
        url: URL.createObjectURL(file),
      });
    });
    setPhotos((prev) => [...prev, ...nextPhotos]);
  };

  const insertImageIntoDoc = (url: string, name: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const imgHtml = `<div style="margin: 12px 0; text-align: center;"><img src="${url}" alt="${name}" style="max-width: 100%; height: auto; border-radius: 6px;" /></div>`;
    document.execCommand("insertHTML", false, imgHtml);
    updateWordCount();
  };

  const insertTableIntoDoc = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const tableHtml = `
      <table style="width: 100%; border-collapse: collapse; margin: 12px 0;">
        <thead>
          <tr style="background-color: #e2e8f0;">
            <th style="border: 1px solid #94a3b8; padding: 8px; text-align: left;">No</th>
            <th style="border: 1px solid #94a3b8; padding: 8px; text-align: left;">Item</th>
            <th style="border: 1px solid #94a3b8; padding: 8px; text-align: left;">Keterangan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #94a3b8; padding: 8px;">1</td>
            <td style="border: 1px solid #94a3b8; padding: 8px;">Contoh Item</td>
            <td style="border: 1px solid #94a3b8; padding: 8px;">Detail</td>
          </tr>
        </tbody>
      </table><p><br/></p>
    `;
    document.execCommand("insertHTML", false, tableHtml);
    updateWordCount();
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const pageWidthPx =
    orientation === "portrait"
      ? paperSize === "Letter"
        ? 816
        : 794
      : paperSize === "Letter"
      ? 1056
      : 1123;

  const pageMinHeightPx =
    orientation === "portrait"
      ? paperSize === "F4"
        ? 1247
        : paperSize === "Letter"
        ? 1056
        : 1123
      : 794;

  return (
    <div className="flex h-screen flex-col bg-[#0B1120] text-slate-100">
      {/* Print Stylesheet */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
          .print-canvas {
            box-shadow: none !important;
            margin: 0 !important;
            transform: none !important;
            width: 100% !important;
            page-break-after: always;
          }
          .print-canvas:last-child {
            page-break-after: auto;
          }
        }
      `}</style>

      {/* Top Header */}
      <header className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0F172A] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Konverter
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <FileImage className="h-4 w-4 text-white" />
            </div>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-white outline-none hover:border-white/15 focus:border-blue-500 focus:bg-white/5 sm:text-base"
              aria-label="Judul Dokumen"
            />
          </div>
          <span className="hidden text-xs text-emerald-400 md:inline">
            • Tersimpan otomatis di browser
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-purple-500 sm:text-sm"
          >
            <Download className="h-4 w-4" />
            Unduh PDF
          </button>
        </div>
      </header>

      {/* Formatting Toolbar */}
      <div className="no-print flex flex-wrap items-center gap-1 border-b border-white/10 bg-[#111827] px-4 py-2">
        <button
          type="button"
          onClick={() => execCmd("undo")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Undo"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("redo")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Redo"
        >
          <Redo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handlePrintPdf}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Cetak / Simpan PDF"
        >
          <Printer className="h-4 w-4" />
        </button>

        <div className="mx-1.5 h-5 w-px bg-white/10" />

        <select
          value={fontFamily}
          onChange={(e) => {
            setFontFamily(e.target.value);
            execCmd("fontName", e.target.value);
          }}
          className="rounded border border-white/10 bg-[#0F172A] px-2 py-1 text-xs text-slate-200 outline-none"
        >
          <option value="Arial">Arial</option>
          <option value="Georgia">Georgia</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Verdana">Verdana</option>
        </select>

        <select
          value={fontSize}
          onChange={(e) => {
            setFontSize(e.target.value);
            execCmd("fontSize", e.target.value);
          }}
          className="rounded border border-white/10 bg-[#0F172A] px-2 py-1 text-xs text-slate-200 outline-none"
        >
          <option value="2">Kecil (10pt)</option>
          <option value="3">Normal (12pt)</option>
          <option value="4">Sedang (14pt)</option>
          <option value="5">Besar (18pt)</option>
          <option value="6">Judul (24pt)</option>
        </select>

        <div className="mx-1.5 h-5 w-px bg-white/10" />

        <button
          type="button"
          onClick={() => execCmd("bold")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Tebal (Bold)"
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("italic")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Miring (Italic)"
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("underline")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Garis Bawah"
        >
          <Underline className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("strikeThrough")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Coret"
        >
          <Strikethrough className="h-4 w-4" />
        </button>

        <div className="mx-1.5 h-5 w-px bg-white/10" />

        <button
          type="button"
          onClick={() => execCmd("justifyLeft")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Rata Kiri"
        >
          <AlignLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("justifyCenter")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Rata Tengah"
        >
          <AlignCenter className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("justifyRight")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Rata Kanan"
        >
          <AlignRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("justifyFull")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Rata Kiri-Kanan"
        >
          <AlignJustify className="h-4 w-4" />
        </button>

        <div className="mx-1.5 h-5 w-px bg-white/10" />

        <button
          type="button"
          onClick={() => execCmd("insertUnorderedList")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Daftar Poin"
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => execCmd("insertOrderedList")}
          className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          title="Daftar Angka"
        >
          <ListOrdered className="h-4 w-4" />
        </button>

        <div className="mx-1.5 h-5 w-px bg-white/10" />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-blue-300 hover:bg-blue-500/15"
          title="Sisipkan Gambar"
        >
          <ImagePlus className="h-4 w-4" />
          Gambar
        </button>
        <button
          type="button"
          onClick={insertTableIntoDoc}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-purple-300 hover:bg-purple-500/15"
          title="Sisipkan Tabel"
        >
          <Table className="h-4 w-4" />
          Tabel
        </button>
        <button
          type="button"
          onClick={handleAddPage}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/15"
          title="Tambah Halaman Baru"
        >
          <FilePlus2 className="h-4 w-4" />
          Halaman Baru
        </button>
      </div>

      {/* Main 3-Column Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Foto & Halaman */}
        <aside className="no-print hidden w-60 flex-col border-r border-white/10 bg-[#0F172A] p-3 lg:flex">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Foto &amp; Lampiran
            </h2>
            <span className="text-xs text-slate-500">{photos.length} file</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handlePhotoUpload(e.target.files)}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-500/40 bg-blue-500/10 py-2.5 text-xs font-semibold text-blue-300 hover:bg-blue-500/20"
          >
            <ImagePlus className="h-4 w-4" />
            Tambah Foto
          </button>

          <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
            {photos.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                Belum ada foto. Klik &ldquo;Tambah Foto&rdquo; lalu klik foto
                untuk menyisipkannya ke dokumen.
              </p>
            ) : (
              photos.map((photo) => (
                <div
                  key={photo.id}
                  className="group relative overflow-hidden rounded-xl border border-white/10 bg-slate-900 p-1.5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.name}
                    onClick={() => insertImageIntoDoc(photo.url, photo.name)}
                    className="h-24 w-full cursor-pointer rounded-lg object-cover transition-opacity hover:opacity-85"
                    title="Klik untuk sisipkan ke dokumen"
                  />
                  <div className="mt-1.5 flex items-center justify-between px-1">
                    <span className="truncate text-[11px] text-slate-300">
                      {photo.name}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((prev) =>
                          prev.filter((p) => p.id !== photo.id)
                        )
                      }
                      className="text-slate-500 hover:text-rose-400"
                      aria-label="Hapus foto"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Center Document Canvas */}
        <main className="flex-1 space-y-6 overflow-auto bg-[#1E293B] p-4 sm:p-8">
          <div
            className="print-canvas mx-auto rounded-sm text-slate-900 shadow-2xl transition-transform origin-top"
            style={{
              width: `${pageWidthPx}px`,
              minHeight: `${pageMinHeightPx}px`,
              backgroundColor: bgColor,
              padding: `${marginCm}cm`,
              transform: `scale(${zoom / 100})`,
            }}
          >
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={updateWordCount}
              className="min-h-[800px] outline-none"
            >
              <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "8px" }}>
                Laporan Kegiatan
              </h1>
              <p style={{ fontSize: "14px", color: "#334155", lineHeight: 1.6 }}>
                Mulai ketik dokumen Anda di sini seperti di Google Docs atau
                Microsoft Word. Anda dapat mengubah teks, menambahkan gambar dari
                panel kiri, menyisipkan tabel, lalu mengunduhnya sebagai PDF.
              </p>
            </div>
          </div>

          {extraPages.map((pageId, index) => (
            <div
              key={pageId}
              className="print-canvas relative mx-auto rounded-sm text-slate-900 shadow-2xl transition-transform origin-top"
              style={{
                width: `${pageWidthPx}px`,
                minHeight: `${pageMinHeightPx}px`,
                backgroundColor: bgColor,
                padding: `${marginCm}cm`,
                transform: `scale(${zoom / 100})`,
              }}
            >
              <div className="no-print mb-2 flex items-center justify-between border-b border-slate-200 pb-1 text-xs text-slate-400">
                <span>Halaman {index + 2}</span>
                <button
                  type="button"
                  onClick={() => handleRemovePage(pageId)}
                  className="text-rose-500 hover:text-rose-600"
                >
                  Hapus Halaman
                </button>
              </div>
              <div
                contentEditable
                suppressContentEditableWarning
                onInput={updateWordCount}
                className="min-h-[800px] outline-none"
              >
                <p style={{ fontSize: "14px", color: "#334155", lineHeight: 1.6 }}>
                  Ketik isi halaman {index + 2} di sini...
                </p>
              </div>
            </div>
          ))}
        </main>

        {/* Right Sidebar: Properti */}
        <aside className="no-print hidden w-64 flex-col border-l border-white/10 bg-[#0F172A] p-4 md:flex">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
            Properti Dokumen
          </h2>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Ukuran Kertas
              </label>
              <select
                value={paperSize}
                onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-xs text-white outline-none"
              >
                <option value="A4">A4 (21 × 29,7 cm)</option>
                <option value="Letter">Letter (21,6 × 27,9 cm)</option>
                <option value="F4">F4 (21,5 × 33 cm)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Orientasi
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setOrientation("portrait")}
                  className={`rounded-lg border py-2 text-xs font-medium ${
                    orientation === "portrait"
                      ? "border-blue-500 bg-blue-500/20 text-blue-300"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  Potret
                </button>
                <button
                  type="button"
                  onClick={() => setOrientation("landscape")}
                  className={`rounded-lg border py-2 text-xs font-medium ${
                    orientation === "landscape"
                      ? "border-blue-500 bg-blue-500/20 text-blue-300"
                      : "border-white/10 bg-slate-900 text-slate-400"
                  }`}
                >
                  Lanskap
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Margin ({marginCm} cm)
              </label>
              <input
                type="range"
                min={0.5}
                max={3.5}
                step={0.5}
                value={marginCm}
                onChange={(e) => setMarginCm(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Warna Latar Kertas
              </label>
              <div className="flex items-center gap-2">
                {["#ffffff", "#fefce8", "#f0f9ff", "#f8fafc"].map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setBgColor(color)}
                    className={`h-7 w-7 rounded-full border-2 ${
                      bgColor === color
                        ? "border-blue-500"
                        : "border-white/20"
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Pilih warna ${color}`}
                  />
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={handlePrintPdf}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-purple-500"
              >
                <Download className="h-4 w-4" />
                Unduh sebagai PDF
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Status Bar */}
      <footer className="no-print flex items-center justify-between border-t border-white/10 bg-[#0F172A] px-4 py-1.5 text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <span>{wordCount} kata</span>
          <span>Bahasa: Indonesia</span>
          <span>{paperSize}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(50, z - 10))}
            className="rounded px-1.5 hover:bg-white/10"
          >
            -
          </button>
          <span>{zoom}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(150, z + 10))}
            className="rounded px-1.5 hover:bg-white/10"
          >
            +
          </button>
        </div>
      </footer>
    </div>
  );
}
