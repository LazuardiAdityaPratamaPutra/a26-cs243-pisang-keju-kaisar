import { rupiah } from '../../api';
import { angka } from '../../format';
import { useDashboard } from '../../hooks/useDashboard';
import KartuGrafik from './KartuGrafik';

function Sisi({ judul, d, kelas }) {
  return (
    <div className={`rounded-2xl border-2 p-4 ${kelas}`}>
      <p className="text-[13px] font-bold">{judul}</p>
      <p className="mt-1 font-display text-2xl tabular-nums">
        {rupiah(d.omzet_per_hari)}
      </p>
      <p className="text-[13px]">omzet per hari</p>
      <p className="mt-2 text-[13px] tabular-nums">
        {angka(d.transaksi_per_hari)} transaksi per hari
      </p>
      <p className="text-[13px] tabular-nums">dari {d.hari} hari</p>
    </div>
  );
}

export default function HujanBanding({ dari, sampai }) {
  const hasil = useDashboard('hujan', { dari, sampai });
  return (
    <KartuGrafik
      judul="Hujan vs tidak hujan"
      satuan="Hari lengkap di luar libur kuliah"
      hasil={hasil}
    >
      {(baris) => {
        // Dicari lewat nilai hari_hujan, BUKAN lewat urutan array,
        // supaya label tidak tertukar kalau urutan dari API berubah.
        const hujan = baris.find((b) => b.hari_hujan === true);
        const kering = baris.find((b) => b.hari_hujan === false);

        if (!hujan || !kering) {
          return (
            <p className="py-10 text-center text-sm font-semibold text-redup">
              Perlu data hari hujan dan hari tidak hujan untuk dibandingkan.
            </p>
          );
        }

        const selisih =
          ((hujan.omzet_per_hari - kering.omzet_per_hari) /
            kering.omzet_per_hari) *
          100;

        return (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Sisi
                judul="Tidak hujan"
                d={kering}
                kelas="border-daun-muda bg-[#e4f5e9] text-[#14532d]"
              />
              <Sisi
                judul="Hujan"
                d={hujan}
                kelas="border-lebih bg-[#e3f3f7] text-[#0f4c5e]"
              />
            </div>
            <p className="mt-3 text-[15px] font-semibold">
              Omzet harian saat hujan {selisih < 0 ? 'turun' : 'naik'}{' '}
              {angka(Math.abs(selisih))}% dibanding hari tidak hujan.
            </p>
          </>
        );
      }}
    </KartuGrafik>
  );
}
