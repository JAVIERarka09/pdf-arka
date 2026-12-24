import { Zap, Sparkles, Ban, Smartphone } from "lucide-react";

const FEATURES = [
  {
    title: "Cepat & Aman",
    desc: "Semua proses konversi berjalan 100% di browser Anda. Foto tidak pernah diunggah ke server mana pun.",
    icon: Zap,
    gradient: "from-blue-500/20 to-cyan-500/20",
    iconColor: "text-blue-400",
  },
  {
    title: "Kualitas HD",
    desc: "Pertahankan ketajaman foto asli atau atur kompresi sesuai kebutuhan tanpa merusak detail penting.",
    icon: Sparkles,
    gradient: "from-purple-500/20 to-pink-500/20",
    iconColor: "text-purple-400",
  },
  {
    title: "Tanpa Watermark",
    desc: "Hasil PDF dan gambar bersih 100% tanpa logo tambahan, tanpa batasan jumlah file, dan tanpa daftar.",
    icon: Ban,
    gradient: "from-emerald-500/20 to-teal-500/20",
    iconColor: "text-emerald-400",
  },
  {
    title: "Semua Perangkat",
    desc: "Tampilan responsif yang nyaman digunakan di HP Android, iPhone, tablet, maupun laptop dan desktop.",
    icon: Smartphone,
    gradient: "from-amber-500/20 to-orange-500/20",
    iconColor: "text-amber-400",
  },
];

export default function Features() {
  return (
    <section id="fitur" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          Kenapa Memilih FotoJadi PDF?
        </h2>
        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          Dirancang untuk kecepatan, privasi, dan kemudahan di setiap perangkat.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all hover:border-blue-500/40 hover:bg-white/[0.05]"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} ring-1 ring-white/10`}
              >
                <Icon className={`h-6 w-6 ${item.iconColor}`} />
              </div>
              <h3 className="text-base font-bold text-white">{item.title}</h3>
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
