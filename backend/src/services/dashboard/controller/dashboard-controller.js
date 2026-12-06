import { InvariantError } from '../../../exceptions/index.js';
import tangani from '../../../utils/tangani.js';
import * as repo from '../repositories/dashboard-repositories.js';

const LABEL = 'Data contoh';

async function tentukanPeriode(query) {
  const penuh = await repo.ambilRentangData();
  const dari = query.dari || penuh.dari;
  const sampai = query.sampai || penuh.sampai;

  if (dari && sampai && dari > sampai) {
    throw new InvariantError(
      'Tanggal dari tidak boleh setelah tanggal sampai',
      'PARAMETER_TIDAK_VALID',
    );
  }
  return { dari, sampai };
}

// Pembungkus bersama: hitung periode, ambil data, bentuk amplop respons
function buatHandler(pesanGagal, ambilData, kosong) {
  return tangani(pesanGagal, async (req, res) => {
    const query = req.valid.query;
    const periode = await tentukanPeriode(query);

    // Belum ada data sama sekali di database
    if (!periode.dari || !periode.sampai) {
      return res.json({
        data: [],
        label: LABEL,
        periode,
        pesan: 'Belum ada data pada periode ini',
      });
    }

    const data = await ambilData(periode, query);
    if (kosong(data)) {
      return res.json({
        data: [],
        label: LABEL,
        periode,
        pesan: 'Belum ada data pada periode ini',
      });
    }
    res.json({ data, label: LABEL, periode });
  });
}

const adaIsi = (data) => Array.isArray(data) && data.length === 0;

export const ringkasan = buatHandler(
  'Gagal memuat ringkasan. Coba lagi.',
  ({ dari, sampai }) => repo.ambilRingkasan(dari, sampai),
  (d) => d.total_transaksi === 0,
);

export const trenHarian = buatHandler(
  'Gagal memuat tren harian. Coba lagi.',
  ({ dari, sampai }) => repo.ambilTrenHarian(dari, sampai),
  adaIsi,
);

export const trenMingguan = buatHandler(
  'Gagal memuat tren mingguan. Coba lagi.',
  ({ dari, sampai }) => repo.ambilTrenMingguan(dari, sampai),
  adaIsi,
);

export const menuTerlaris = buatHandler(
  'Gagal memuat menu terlaris. Coba lagi.',
  ({ dari, sampai }, { urut }) => repo.ambilMenuTerlaris(dari, sampai, urut),
  adaIsi,
);

export const topping = buatHandler(
  'Gagal memuat topping. Coba lagi.',
  ({ dari, sampai }) => repo.ambilTopping(dari, sampai),
  (d) => d.topping.length === 0,
);

export const jamRamai = buatHandler(
  'Gagal memuat jam ramai. Coba lagi.',
  ({ dari, sampai }) => repo.ambilJamRamai(dari, sampai),
  adaIsi,
);

export const hujan = buatHandler(
  'Gagal memuat perbandingan hujan. Coba lagi.',
  ({ dari, sampai }) => repo.ambilHujan(dari, sampai),
  adaIsi,
);
