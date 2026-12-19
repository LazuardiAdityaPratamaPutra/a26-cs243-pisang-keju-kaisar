import { useState } from 'react';

export default function DaftarBatang({
  baris,
  awal = 5,
  warna = 'bg-daun-muda',
}) {
  const [semua, setSemua] = useState(false);
  const tampil = semua ? baris : baris.slice(0, awal);
  const terbesar = Math.max(...baris.map((b) => b.nilai), 1);

  return (
    <div>
      <ol className="space-y-3.5">
        {tampil.map((b, i) => (
          <li key={b.kunci}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 text-[15px] font-semibold">
                <span className="mr-2 inline-block w-5 text-right text-redup tabular-nums">
                  {i + 1}
                </span>
                {b.nama}
              </p>
              <p className="shrink-0 text-[15px] font-bold tabular-nums">
                {b.utama}
              </p>
            </div>
            <div className="mt-1.5 flex items-center gap-3">
              <div
                role="presentation"
                className="h-3 flex-1 overflow-hidden rounded-full bg-pisang-muda/60"
              >
                <div
                  className={`h-full rounded-full ${warna}`}
                  style={{
                    width: `${Math.max((b.nilai / terbesar) * 100, 2)}%`,
                  }}
                />
              </div>
              <p className="w-36 shrink-0 text-right text-[13px] text-redup tabular-nums">
                {b.kecil}
              </p>
            </div>
          </li>
        ))}
      </ol>

      {baris.length > awal && (
        <button
          type="button"
          onClick={() => setSemua((s) => !s)}
          className="tombol-kecil mt-4 w-full"
        >
          {semua
            ? 'Tampilkan lebih sedikit'
            : `Tampilkan semua (${baris.length})`}
        </button>
      )}
    </div>
  );
}
