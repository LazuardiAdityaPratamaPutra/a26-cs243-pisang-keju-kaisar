import { useState } from 'react';
import { rupiah } from '../../api';
import { angka, persen } from '../../format';
import { useDashboard } from '../../hooks/useDashboard';
import DaftarBatang from './DaftarBatang';
import KartuGrafik from './KartuGrafik';

const PILIHAN = [
  { nilai: 'porsi', label: 'Porsi' },
  { nilai: 'omzet', label: 'Omzet' },
];

export default function MenuTerlaris({ dari, sampai }) {
  const [urut, setUrut] = useState('porsi');
  const hasil = useDashboard('menu-terlaris', { dari, sampai, urut });

  const aksi = (
    <div role="group" aria-label="Urutkan menu" className="flex gap-1.5">
      {PILIHAN.map((p) => (
        <button
          key={p.nilai}
          type="button"
          aria-pressed={urut === p.nilai}
          onClick={() => setUrut(p.nilai)}
          className="chip !min-h-9 !px-3 !text-[13px]"
        >
          {p.label}
        </button>
      ))}
    </div>
  );

  return (
    <KartuGrafik
      judul="Menu terlaris"
      satuan={urut === 'porsi' ? 'Urut porsi terjual' : 'Urut omzet (Rp)'}
      aksi={aksi}
      hasil={hasil}
      bentuk="daftar"
    >
      {(menu) => (
        <DaftarBatang
          baris={menu.map((m) => ({
            kunci: m.menu,
            nama: m.menu,
            nilai: urut === 'porsi' ? m.porsi : m.omzet,
            utama:
              urut === 'porsi' ? `${angka(m.porsi, 0)} porsi` : rupiah(m.omzet),
            kecil:
              urut === 'porsi'
                ? persen(m.persen_porsi)
                : `${angka(m.porsi, 0)} porsi`,
          }))}
        />
      )}
    </KartuGrafik>
  );
}
