import { rupiah } from '../../api';
import { angka, persen } from '../../format';
import { useDashboard } from '../../hooks/useDashboard';
import DaftarBatang from './DaftarBatang';
import KartuGrafik from './KartuGrafik';

export default function ToppingPopuler({ dari, sampai }) {
  const hasil = useDashboard('topping', { dari, sampai });
  const satuan =
    hasil.status === 'siap'
      ? `${persen(hasil.data.persen_transaksi_bertopping)} transaksi memakai topping`
      : 'Jumlah transaksi per topping';

  return (
    <KartuGrafik
      judul="Topping terpopuler"
      satuan={satuan}
      hasil={hasil}
      bentuk="daftar"
    >
      {(d) => (
        <DaftarBatang
          warna="bg-madu"
          baris={d.topping.map((t) => ({
            kunci: t.topping,
            nama: t.topping,
            nilai: t.transaksi,
            utama: `${angka(t.transaksi, 0)} transaksi`,
            kecil: `${persen(t.persen)} · ${rupiah(t.omzet_topping)}`,
          }))}
        />
      )}
    </KartuGrafik>
  );
}
