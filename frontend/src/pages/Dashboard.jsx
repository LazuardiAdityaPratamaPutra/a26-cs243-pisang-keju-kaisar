import { useState } from 'react';
import { tanggalSingkat } from '../format';
import { useDashboard } from '../hooks/useDashboard';
import FilterTanggal from '../components/dashboard/FilterTanggal';
import HujanBanding from '../components/dashboard/HujanBanding';
import JamRamai from '../components/dashboard/JamRamai';
import KartuRingkasan from '../components/dashboard/KartuRingkasan';
import MenuTerlaris from '../components/dashboard/MenuTerlaris';
import PertanyaanBisnis from '../components/dashboard/PertanyaanBisnis';
import ToppingPopuler from '../components/dashboard/ToppingPopuler';
import TrenHarian from '../components/dashboard/TrenHarian';
import TrenMingguan from '../components/dashboard/TrenMingguan';

export default function Dashboard() {
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');

  // Rentang tertukar (dari > sampai): jangan panggil API, tampilkan peringatan
  const salah = Boolean(dari && sampai && dari > sampai);
  const filter = salah ? { dari: '', sampai: '' } : { dari, sampai };

  const ringkasan = useDashboard('ringkasan', filter);
  // Panggilan tanpa filter, hanya untuk tahu tanggal data paling akhir (dipakai tombol preset)
  const penuh = useDashboard('ringkasan', {});
  const batas = penuh.json?.periode?.sampai ?? '';

  const label = ringkasan.json?.label || 'Data contoh';
  const periode = ringkasan.json?.periode;

  function ubahRentang(d, s) {
    setDari(d);
    setSampai(s);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] leading-none">
            Dashboard penjualan
          </h2>
          {periode && !salah && (
            <p className="mt-1.5 text-[15px] text-redup">
              {tanggalSingkat(periode.dari)} sampai{' '}
              {tanggalSingkat(periode.sampai)}
            </p>
          )}
        </div>
        <span className="rounded-full border-2 border-madu bg-[#fff0cf] px-3 py-1 text-sm font-bold text-[#6b4300]">
          {label}
        </span>
      </div>

      <FilterTanggal
        dari={dari}
        sampai={sampai}
        batas={batas}
        onUbah={ubahRentang}
        salah={salah}
      />

      {!salah && (
        <>
          <KartuRingkasan hasil={ringkasan} />
          <TrenHarian {...filter} />
          <TrenMingguan {...filter} />

          <div className="grid gap-6 lg:grid-cols-2">
            <MenuTerlaris {...filter} />
            <ToppingPopuler {...filter} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <HujanBanding {...filter} />
            <JamRamai {...filter} />
          </div>

          <PertanyaanBisnis />

          <p className="text-center text-[13px] text-redup">
            Semua angka berasal dari {label.toLowerCase()} (sintetis), bukan
            penjualan asli. Hanya transaksi selesai yang dihitung.
          </p>
        </>
      )}
    </div>
  );
}
