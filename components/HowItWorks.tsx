import { Upload, SlidersHorizontal, Download } from "lucide-react";

const STEPS = [
  {
    step: "1",
    title: "Upload Foto",
    desc: "Seret dan letakkan foto Anda atau klik tombol Pilih Foto. Anda bisa mengunggah banyak foto sekaligus.",
    icon: Upload,
  },
  {
    step: "2",
    title: "Atur & Pilih Format",
    desc: "Pilih format output (PDF, JPG, PNG, WEBP, atau ZIP), atur ukuran kertas, orientasi, margin, dan urutan halaman.",
    icon: SlidersHorizontal,
  },
  {
    step: "3",
    title: "Download Hasil",
    desc: "Klik Konversi Sekarang. File akan diproses instan di browser dan langsung terunduh ke perangkat Anda.",
    icon: Download,
  },
];

export default function HowItWorks() {
  return (
    <section
      id="cara-pakai"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mb-10 text-center">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          Cara Pakai dalam 3 Langkah
        </h2>
        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          Tidak perlu instal aplikasi tambahan. Semuanya selesai dalam hitungan
          detik.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="relative rounded-2xl border border-white/10 bg-[#0F172A]/80 p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-600/20">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-3xl font-black text-white/10">
                  0{item.step}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
