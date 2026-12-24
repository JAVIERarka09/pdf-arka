import { FileImage } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#070B14]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
            <FileImage className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-bold text-white">
            Javier
          </span>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} Javier. Semua proses konversi
          berjalan 100% di browser Anda.
        </p>

        <div className="flex items-center gap-5 text-xs text-slate-400">
          <a href="#fitur" className="hover:text-white">
            Fitur
          </a>
          <a href="#cara-pakai" className="hover:text-white">
            Cara Pakai
          </a>
          <a href="#faq" className="hover:text-white">
            FAQ
          </a>
        </div>
      </div>
    </footer>
  );
}
