import { rupiah } from '../../api';
import { angka } from '../../format';
import {
  IkonKalender,
  IkonKotak,
  IkonPeringatan,
  IkonStruk,
  IkonUang,
} from '../Ikon';

function Kartu({ judul, nilai, catatan, Ikon, warna, lebar = '' }) {
  return (
    <div className={`nampan p-4 ${lebar}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-bold text-redup">{judul}</p>
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${warna}`}
        >
          <Ikon className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-2 font-display text-[26px] leading-none tabular-nums sm:text-[30px]">
        {nilai}
      </p>
      <p className="mt-1.5 text-[13px] text-redup">{catatan}</p>
    </div>
  );
}

export default function KartuRingkasan({ hasil }) {
  if (hasil.status === 'memuat') {
    return (
      <div
        role="status"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        aria-label="Memuat ringkasan"
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="nampan h-32 animate-pulse motion-reduce:animate-none"
          />
        ))}
      </div>
    );
  }

  if (hasil.status === 'gagal' || hasil.status === 'kosong') {
    return (
      <div role="alert" className="nampan space-y-3 p-5 text-center">
        <IkonPeringatan className="mx-auto h-9 w-9 text-merah" />
        <p className="text-sm font-semibold">{hasil.pesan}</p>
        {hasil.status === 'gagal' && (
          <button type="button" onClick={hasil.ulangi} className="tombol-kecil">
            Coba lagi
          </button>
        )}
      </div>
    );
  }

  const d = hasil.data;
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Kartu
        judul="Total omzet"
        nilai={rupiah(d.total_omzet)}
        catatan="Hanya transaksi selesai"
        Ikon={IkonUang}
        warna="bg-pisang text-tinta"
        lebar="col-span-2 lg:col-span-1"
      />
      <Kartu
        judul="Total porsi"
        nilai={angka(d.total_porsi, 0)}
        catatan="porsi terjual"
        Ikon={IkonKotak}
        warna="bg-[#e4f5e9] text-daun"
      />
      <Kartu
        judul="Total transaksi"
        nilai={angka(d.total_transaksi, 0)}
        catatan={`${angka(d.rata_transaksi_per_hari)} per hari lengkap`}
        Ikon={IkonStruk}
        warna="bg-[#e3f3f7] text-lebih"
      />
      <Kartu
        judul="Rata-rata omzet/hari"
        nilai={rupiah(d.rata_omzet_per_hari)}
        catatan={`dari ${angka(d.hari_lengkap, 0)} hari lengkap`}
        Ikon={IkonKalender}
        warna="bg-[#fff0cf] text-madu"
        lebar="col-span-2 lg:col-span-1"
      />
    </div>
  );
}
