import { ShieldCheck, Sparkles, Zap } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="beranda"
      className="relative overflow-hidden pt-10 pb-8 sm:pt-14 sm:pb-10"
    >
      {/* Background Glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[640px] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-indigo-600/20 blur-3xl" />

      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        {/* Badge */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-medium text-blue-300 sm:text-sm">
          <Sparkles className="h-3.5 w-3.5 text-blue-400" />
          <span>100% Gratis • Tanpa Watermark • Tanpa Daftar</span>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Ubah Foto Jadi{" "}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            PDF
          </span>{" "}
          dalam Sekejap
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base lg:text-lg">
          Konversi foto JPG, PNG, WEBP, atau HEIC menjadi dokumen PDF rapi atau
          format gambar lainnya. Semua proses berjalan 100% di browser Anda
          tanpa upload ke server.
        </p>

        {/* Quick Trust Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400 sm:gap-6 sm:text-sm">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Privasi Terjaga</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-amber-400" />
            <span>Proses Instan</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-purple-400" />
            <span>Bisa Banyak Foto Sekaligus</span>
          </div>
        </div>
      </div>
    </section>
  );
}
