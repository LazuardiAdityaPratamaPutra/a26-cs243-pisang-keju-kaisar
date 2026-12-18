import tangani from '../../../utils/tangani.js';
import { ramalOmzet } from '../forecast-service.js';
import { ambilPerkiraan7Hari } from '../perkiraan-service.js';

export const prediksiOmzet = tangani(
  'Gagal membuat prediksi. Coba lagi.',
  async (req, res) => {
    const data = await ramalOmzet(req.valid.query.hari);
    if (!data) {
      return res.json({
        data: null,
        pesan: 'Belum ada data rekap harian untuk diprediksi.',
      });
    }
    res.json({ data, label: 'Prediksi model' });
  },
);

export const perkiraanDefault = tangani(
  'Gagal mengambil perkiraan. Coba lagi.',
  async (req, res) => {
    res.json({ data: await ambilPerkiraan7Hari(), label: 'Estimasi' });
  },
);
