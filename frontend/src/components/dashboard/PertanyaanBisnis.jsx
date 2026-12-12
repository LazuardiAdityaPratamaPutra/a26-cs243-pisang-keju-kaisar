import { useState } from 'react';

const PERTANYAAN = [
  {
    nomor: 1,
    tanya: 'Menu apa yang paling laku per hari dan per minggu?',
    jawab:
      'Pisang Coklat Keju paling laku (4.862 porsi, 17,5%). Tiga teratas (Pisang Coklat Keju, Pisang Keju, Pisang Milo) menyumbang 43,2% porsi. Menu ini nomor 1 pada 40 dari 51 minggu penuh.',
  },
  {
    nomor: 2,
    tanya: 'Bagaimana tren penjualan harian dan mingguan?',
    jawab:
      'Omzet mingguan normal rata-rata Rp9.858.250, turun menjadi Rp5.427.667 saat libur kuliah (sekitar 45% lebih rendah). Hari terbaik rata-rata Jumat (Rp1.596.861), terendah Minggu (Rp1.002.282).',
  },
  {
    nomor: 3,
    tanya: 'Topping apa yang paling sering dipilih?',
    jawab:
      'Keju paling sering dipilih (29,7% dari transaksi bertopping). Baru 35,1% transaksi memakai topping.',
  },
  {
    nomor: 4,
    tanya: 'Jam berapa penjualan paling ramai?',
    jawab: 'Puncak pada 19.00. Jam 18.00 sampai 20.59 memuat 54,0% transaksi.',
  },
  {
    nomor: 5,
    tanya: 'Seberapa berbeda penjualan pada hari hujan dan tidak hujan?',
    jawab:
      'Omzet hari hujan sekitar 28,6% lebih rendah dibanding hari tidak hujan (di luar libur kuliah).',
  },
];

const REKOMENDASI = [
  'Utamakan stok bahan untuk Pisang Coklat Keju, Pisang Keju, dan Pisang Milo: ketiganya 43,2% dari porsi (pertanyaan 1).',
  'Siapkan tenaga dan bahan penuh pada jam 18.00 sampai 20.59, saat 54,0% transaksi terjadi (pertanyaan 4).',
  'Kurangi persiapan bahan saat hujan, karena penjualan sekitar 28,6% lebih rendah, dan pertimbangkan promosi khusus hari hujan (pertanyaan 5).',
  'Rencanakan stok dan promosi saat libur kuliah: omzet sekitar 45% lebih rendah (pertanyaan 2).',
  'Tawarkan topping secara aktif, terutama Keju, karena baru 35,1% transaksi memakainya (pertanyaan 3).',
];

export default function PertanyaanBisnis() {
  // Menyimpan nomor pertanyaan yang sedang dibuka (null = semua tertutup)
  const [terbuka, setTerbuka] = useState(null);

  function toggle(nomor) {
    setTerbuka((sebelumnya) => (sebelumnya === nomor ? null : nomor));
  }

  return (
    <section className="nampan min-w-0 space-y-5 p-4">
      <header>
        <h2 className="font-display text-xl leading-tight">
          Pertanyaan bisnis dan rekomendasi
        </h2>
        <p className="mt-1 text-[13px] text-redup">
          Jawaban berdasarkan data contoh 1 Nov 2025 – 31 Okt 2026. Klik
          pertanyaan untuk melihat jawabannya.
        </p>
      </header>

      {/* Bagian 1: Daftar pertanyaan (accordion) */}
      <div className="space-y-2.5">
        {PERTANYAAN.map((item) => {
          const aktif = terbuka === item.nomor;
          return (
            <div
              key={item.nomor}
              className="overflow-hidden rounded-2xl border-2 border-tepi bg-white lg:rounded-xl lg:border lg:border-[#e1d9b8]"
            >
              <button
                type="button"
                aria-expanded={aktif}
                onClick={() => toggle(item.nomor)}
                className="flex w-full items-center justify-between gap-3 p-3.5 text-left text-[15px] font-bold text-tinta transition-colors hover:bg-pisang-muda/30"
              >
                <span>
                  {item.nomor}. {item.tanya}
                </span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 text-sm font-bold text-daun transition-transform ${
                    aktif ? 'rotate-180' : ''
                  }`}
                >
                  ▼
                </span>
              </button>

              {aktif && (
                <div className="border-t border-tepi bg-[#faf8ee] px-3.5 py-3 text-[14px] leading-relaxed text-tinta">
                  {item.jawab}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bagian 2: Rekomendasi bisnis */}
      <div className="rounded-2xl border-2 border-daun-muda bg-[#e4f5e9] p-4 lg:rounded-xl lg:border">
        <h3 className="font-display text-lg leading-tight text-daun">
          Rekomendasi
        </h3>
        <ul className="mt-2.5 list-disc space-y-2 pl-5 text-[14px] leading-relaxed text-[#14532d]">
          {REKOMENDASI.map((teks, idx) => (
            <li key={idx}>{teks}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
