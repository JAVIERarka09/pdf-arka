"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Apakah foto saya diunggah ke server?",
    a: "Tidak. Semua proses konversi FotoJadi PDF berjalan 100% di browser Anda menggunakan JavaScript, Canvas API, dan jsPDF. Foto Anda tidak pernah meninggalkan perangkat.",
  },
  {
    q: "Apakah ada batasan jumlah foto atau watermark?",
    a: "Tidak ada watermark dan tidak perlu mendaftar. Anda bisa menggabungkan banyak foto sekaligus menjadi 1 file PDF atau ZIP dengan batas ukuran maksimal 50MB per file.",
  },
  {
    q: "Bagaimana cara mengatur urutan halaman PDF?",
    a: "Setelah foto diunggah, Anda bisa menyeret (drag) kartu thumbnail foto untuk mengubah urutannya. Di HP, Anda juga bisa menggunakan tombol panah kiri/kanan.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          Pertanyaan Umum (FAQ)
        </h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-white sm:text-base"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-slate-300">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
