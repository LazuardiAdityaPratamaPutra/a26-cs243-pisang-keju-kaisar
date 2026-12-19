import { useState } from 'react';
import { rupiah } from '../../api';
import { tanggalPendek, tanggalSingkat } from '../../format';
import { usePerkiraan } from '../../hooks/usePerkiraan';
import { useSkenario } from '../../hooks/useSkenario';
import { IkonPeringatan } from '../Ikon';
import { KerangkaPerkiraan } from '../Kerangka';

const jutaan = (n) =>
  `${(n / 1_000_000).toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} jt`;

const labelHari = (p) => `${p.hari}, ${tanggalPendek(p.tanggal)}`;

function Lencana({ children }) {
  return (
    <span className="rounded-full border-2 border-madu bg-[#fff0cf] px-3 py-1 text-sm font-bold text-[#6b4300]">
      {children}
    </span>
  );
}

const NADA = {
  netral: 'bg-[#f1ede0] text-redup',
  hijau: 'bg-[#e4f5e9] text-[#14532d]',
  biru: 'bg-[#e3f3f7] text-[#0f4c5e]',
};

function Chip({ nada = 'netral', children }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${NADA[nada]}`}
    >
      {children}
    </span>
  );
}

function Hero({ data, tertinggi, terendah }) {
  const { prediksi, total } = data;
  const awal = prediksi[0].tanggal;
  const akhir = prediksi[prediksi.length - 1].tanggal;

  return (
    <div className="rounded-[22px] border-2 border-daun-tua bg-daun p-5 text-white shadow-[0_5px_0_var(--color-daun-tua)] lg:rounded-2xl lg:border lg:shadow-none">
      <p className="text-sm font-semibold text-pisang-muda">
        Total perkiraan {prediksi.length} hari
      </p>
      <p className="mt-1 font-display text-[40px] leading-none tabular-nums text-pisang">
        {rupiah(total)}
      </p>
      <p className="mt-2 text-sm text-pisang-muda/90">
        {tanggalPendek(awal)} – {tanggalSingkat(akhir)}
        {data.data_terakhir &&
          ` · dihitung dari data sampai ${tanggalSingkat(data.data_terakhir)}`}
      </p>

      <div className="mt-4 grid gap-3 border-t border-white/20 pt-4 sm:grid-cols-3">
        <div>
          <p className="text-[13px] text-pisang-muda/80">Rata-rata per hari</p>
          <p className="font-bold tabular-nums">
            {rupiah(Math.round(total / prediksi.length))}
          </p>
        </div>
        <div>
          <p className="text-[13px] text-pisang-muda/80">Tertinggi</p>
          <p className="font-bold">{labelHari(tertinggi)}</p>
          <p className="text-sm tabular-nums">{rupiah(tertinggi.omzet)}</p>
        </div>
        <div>
          <p className="text-[13px] text-pisang-muda/80">Terendah</p>
          <p className="font-bold">{labelHari(terendah)}</p>
          <p className="text-sm tabular-nums">{rupiah(terendah.omzet)}</p>
        </div>
      </div>
    </div>
  );
}

function Grafik({ prediksi, tertinggi, terendah }) {
  const maks = Math.max(...prediksi.map((p) => p.omzet));

  return (
    <section className="nampan p-4" aria-labelledby="judul-pola">
      <header className="mb-4">
        <h3 id="judul-pola" className="font-display text-xl leading-tight">
          Pola harian
        </h3>
        <p className="text-[13px] text-redup">Omzet estimasi per hari</p>
      </header>

      <div
        role="img"
        aria-label={`Grafik batang omzet estimasi. Tertinggi ${labelHari(tertinggi)} ${rupiah(tertinggi.omzet)}, terendah ${labelHari(terendah)} ${rupiah(terendah.omzet)}.`}
        className="flex items-end gap-1.5 sm:gap-3"
      >
        {prediksi.map((p) => {
          const warna =
            p === tertinggi
              ? 'bg-madu'
              : p === terendah
                ? 'bg-lebih'
                : 'bg-daun-muda';
          return (
            <div
              key={p.tanggal}
              title={`${labelHari(p)}: ${rupiah(p.omzet)}`}
              className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
            >
              <span className="text-[11px] font-bold tabular-nums sm:text-xs">
                {jutaan(p.omzet)}
              </span>
              <div className="flex h-40 w-full items-end sm:h-48">
                <div
                  className={`w-full rounded-t-lg ${warna}`}
                  style={{ height: `${Math.max(4, (p.omzet / maks) * 100)}%` }}
                />
              </div>
              <span className="text-xs font-bold">{p.hari.slice(0, 3)}</span>
              <span className="text-[11px] text-redup">
                {tanggalPendek(p.tanggal)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-redup">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-madu" /> Tertinggi
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-daun-muda" /> Hari biasa
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-lebih" /> Terendah
        </span>
      </div>
    </section>
  );
}

function Rincian({ prediksi, tertinggi }) {
  return (
    <section className="nampan p-4" aria-labelledby="judul-rincian">
      <header className="mb-3">
        <h3 id="judul-rincian" className="font-display text-xl leading-tight">
          Rincian {prediksi.length} hari
        </h3>
      </header>

      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full text-left text-[15px]">
          <caption className="sr-only">
            Perkiraan omzet harian beserta asumsi kondisi
          </caption>
          <thead>
            <tr className="border-b border-[#ece6cc] text-[13px] text-redup">
              <th scope="col" className="py-2 pr-3 font-semibold">
                Tanggal
              </th>
              <th
                scope="col"
                className="hidden py-2 pr-3 font-semibold sm:table-cell"
              >
                Hari
              </th>
              <th
                scope="col"
                className="hidden py-2 pr-3 font-semibold md:table-cell"
              >
                Hujan
              </th>
              <th
                scope="col"
                className="hidden py-2 pr-3 font-semibold md:table-cell"
              >
                Libur kuliah
              </th>
              <th
                scope="col"
                className="hidden py-2 pr-3 font-semibold md:table-cell"
              >
                Gerai
              </th>
              <th scope="col" className="py-2 text-right font-semibold">
                Estimasi omzet
              </th>
            </tr>
          </thead>
          <tbody>
            {prediksi.map((p) => (
              <tr
                key={p.tanggal}
                className={`border-b border-[#f1ecd6] last:border-0 ${p === tertinggi ? 'bg-[#fff6e3]' : ''}`}
              >
                <td className="py-2.5 pr-3 font-semibold">
                  {tanggalSingkat(p.tanggal)}
                  <span className="block text-[13px] font-normal text-redup sm:hidden">
                    {p.hari}
                  </span>
                  {(p.hujan || p.libur_kuliah || p.tutup) && (
                    <span className="mt-1.5 flex flex-wrap gap-1 md:hidden">
                      {p.hujan && <Chip nada="biru">Hujan</Chip>}
                      {p.libur_kuliah && <Chip nada="biru">Libur kuliah</Chip>}
                      {p.tutup && <Chip nada="netral">Gerai tutup</Chip>}
                    </span>
                  )}
                </td>
                <td className="hidden py-2.5 pr-3 sm:table-cell">{p.hari}</td>
                <td className="hidden py-2.5 pr-3 md:table-cell">
                  <Chip nada={p.hujan ? 'biru' : 'netral'}>
                    {p.hujan ? 'Ya' : 'Tidak'}
                  </Chip>
                </td>
                <td className="hidden py-2.5 pr-3 md:table-cell">
                  <Chip nada={p.libur_kuliah ? 'biru' : 'netral'}>
                    {p.libur_kuliah ? 'Ya' : 'Tidak'}
                  </Chip>
                </td>
                <td className="hidden py-2.5 pr-3 md:table-cell">
                  <Chip nada={p.tutup ? 'netral' : 'hijau'}>
                    {p.tutup ? 'Tutup' : 'Buka'}
                  </Chip>
                </td>
                <td className="py-2.5 text-right font-bold tabular-nums">
                  {rupiah(p.omzet)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Samping({ data }) {
  const { prediksi } = data;
  const sebagian = (kunci) => prediksi.some((p) => p[kunci]);

  const info = [
    ['Model', data.model],
    ['Data terakhir', tanggalSingkat(data.data_terakhir)],
    ['Horizon', `${prediksi.length} hari`],
    ['Sumber data', data.sumber_data?.split('/').pop()],
    ['Versi API', data.versi],
  ].filter(([, nilai]) => nilai);

  const asumsi = [
    ['Hujan', sebagian('hujan') ? 'Sebagian' : 'Tidak'],
    ['Libur kuliah', sebagian('libur_kuliah') ? 'Sebagian' : 'Tidak'],
    ['Gerai', sebagian('tutup') ? 'Ada hari tutup' : 'Buka'],
  ];

  return (
    <aside className="space-y-4" aria-label="Informasi model">
      <section className="nampan p-4">
        <h3 className="mb-2 font-display text-xl leading-tight">
          Informasi model
        </h3>
        <dl className="divide-y divide-[#f1ecd6] text-[15px]">
          {info.map(([nama, nilai]) => (
            <div key={nama} className="flex justify-between gap-3 py-2">
              <dt className="text-redup">{nama}</dt>
              <dd className="text-right font-semibold break-all">{nilai}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="nampan p-4">
        <h3 className="mb-3 font-display text-xl leading-tight">
          Asumsi kondisi
        </h3>
        <div className="grid grid-cols-3 gap-2 text-center">
          {asumsi.map(([nama, nilai]) => (
            <div key={nama} className="rounded-xl bg-[#faf7e8] px-1 py-2.5">
              <p className="text-xs text-redup">{nama}</p>
              <p className="text-sm font-bold">{nilai}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] text-redup">
          Nilai bawaan bila kondisi masa depan tidak diisi.
        </p>
      </section>

      <div className="rounded-2xl border border-madu/60 bg-[#fff0cf] p-4 text-[14px] leading-relaxed text-[#6b4300]">
        <p className="font-bold">Tentang angka ini</p>
        <p className="mt-1">
          Perkiraan berasal dari model pembelajaran mesin, bukan angka pasti.
          Rata-rata kesalahan pada data uji sekitar <b>17–18%</b>, dan model
          dilatih dengan <b>data contoh (sintetis)</b>.
        </p>
      </div>
    </aside>
  );
}

function PilihKondisi({ label, checked, onChange }) {
  return (
    <label className="cursor-pointer">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="inline-block rounded-full border-2 border-tepi bg-white px-3 py-1.5 text-[13px] font-bold transition-colors peer-checked:border-daun peer-checked:bg-daun-muda peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-madu">
        {label}
      </span>
    </label>
  );
}

const kondisiDari = (prediksi) =>
  prediksi.map((p) => ({
    hari_hujan: Boolean(p.hujan),
    libur_kuliah: Boolean(p.libur_kuliah),
    tutup: Boolean(p.tutup),
  }));

function AturKondisi({ dasar, tampil, skenario }) {
  const [kondisi, setKondisi] = useState(() => kondisiDari(dasar.prediksi));
  const sibuk = skenario.status === 'memuat';

  const ubah = (i, kunci) => (nilai) =>
    setKondisi((daftar) =>
      daftar.map((k, n) => (n === i ? { ...k, [kunci]: nilai } : k)),
    );

  function hitung() {
    skenario.hitung(kondisi.map((k, i) => ({ hari_ke: i + 1, ...k })));
  }

  function kembali() {
    setKondisi(kondisiDari(dasar.prediksi));
    skenario.reset();
  }

  return (
    <details className="nampan p-4" open={skenario.status !== 'diam'}>
      <summary className="cursor-pointer font-display text-xl leading-tight">
        Atur kondisi 7 hari ke depan
      </summary>
      <p className="mt-2 text-[13px] text-redup">
        Tandai hari yang hujan, libur kuliah, atau gerai tutup, lalu hitung
        ulang. Gerai tutup dihitung Rp0.
      </p>

      <ul className="mt-3 divide-y divide-[#f1ecd6]">
        {kondisi.map((k, i) => {
          const p = tampil.prediksi[i];
          return (
            <li key={i} className="space-y-2 py-3">
              <p className="text-[15px] font-semibold">
                {p ? labelHari(p) : `Hari ke-${i + 1}`}
              </p>
              <div className="flex flex-wrap gap-2">
                <PilihKondisi
                  label="Hujan"
                  checked={k.hari_hujan}
                  onChange={ubah(i, 'hari_hujan')}
                />
                <PilihKondisi
                  label="Libur kuliah"
                  checked={k.libur_kuliah}
                  onChange={ubah(i, 'libur_kuliah')}
                />
                <PilihKondisi
                  label="Gerai tutup"
                  checked={k.tutup}
                  onChange={ubah(i, 'tutup')}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {skenario.status === 'gagal' && (
        <p role="alert" className="mt-2 text-sm font-semibold text-merah">
          {skenario.pesan}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={hitung}
          disabled={sibuk}
          className="tombol-kecil"
        >
          {sibuk ? 'Menghitung...' : 'Hitung ulang perkiraan'}
        </button>
        {skenario.status !== 'diam' && (
          <button
            type="button"
            onClick={kembali}
            disabled={sibuk}
            className="tombol-kecil"
          >
            Kembali ke bawaan
          </button>
        )}
      </div>
    </details>
  );
}

function Isi({ data, aturan }) {
  const { prediksi } = data;
  const tertinggi = prediksi.reduce((a, b) => (b.omzet > a.omzet ? b : a));
  const terendah = prediksi.reduce((a, b) => (b.omzet < a.omzet ? b : a));

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <div className="min-w-0 space-y-4">
        <Hero data={data} tertinggi={tertinggi} terendah={terendah} />
        <Grafik prediksi={prediksi} tertinggi={tertinggi} terendah={terendah} />
        {aturan}
        <Rincian prediksi={prediksi} tertinggi={tertinggi} />
      </div>
      <Samping data={data} />
    </div>
  );
}

export default function PerkiraanOmzet() {
  const hasil = usePerkiraan();
  const skenario = useSkenario();
  const dasar = hasil.status === 'siap' ? hasil.data : null;
  const data = skenario.status === 'siap' ? skenario.data : dasar;

  return (
    <section aria-labelledby="judul-perkiraan" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="judul-perkiraan"
            className="font-display text-2xl leading-none"
          >
            Perkiraan omzet 7 hari
          </h2>
          <p className="mt-1.5 text-sm text-redup">
            Estimasi omzet harian dari model pembelajaran mesin.
          </p>
        </div>
        <div className="flex gap-2">
          <Lencana>{data?.label ?? 'Estimasi'}</Lencana>
          <Lencana>{data?.keterangan ?? 'Data contoh'}</Lencana>
          {skenario.status === 'siap' && <Lencana>Kondisi diatur</Lencana>}
        </div>
      </div>

      {hasil.status === 'memuat' && <KerangkaPerkiraan />}

      {hasil.status === 'gagal' && (
        <div
          role="alert"
          className="nampan flex flex-col items-center gap-3 px-4 py-10 text-center"
        >
          <IkonPeringatan className="h-9 w-9 text-merah" />
          <p className="max-w-sm text-sm font-semibold text-merah">
            {hasil.pesan}
          </p>
          <button type="button" onClick={hasil.ulangi} className="tombol-kecil">
            Coba lagi
          </button>
        </div>
      )}

      {data && (
        <Isi
          data={data}
          aturan={
            <AturKondisi dasar={dasar} tampil={data} skenario={skenario} />
          }
        />
      )}
    </section>
  );
}
