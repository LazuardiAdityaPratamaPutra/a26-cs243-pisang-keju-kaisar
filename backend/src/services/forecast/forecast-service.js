import { ServerError } from '../../exceptions/index.js';
import { geserHari } from '../../utils/tanggal.js';
import * as repo from './repositories/forecast-repositories.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
const BATAS_WAKTU_MS = 15000;
const JUMLAH_RIWAYAT = 45; // hari terakhir yang dikirim ke model
const NAMA_HARI = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export const MAKS_HARI = 14;

const namaHari = (iso) => NAMA_HARI[new Date(`${iso}T00:00:00Z`).getUTCDay()];

async function panggilModel(rows) {
  let res;
  try {
    res = await fetch(`${ML_SERVICE_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows }),
      signal: AbortSignal.timeout(BATAS_WAKTU_MS),
    });
  } catch (err) {
    console.error('Layanan prediksi tidak dapat dihubungi:', err.message);
    throw new ServerError(
      'Layanan prediksi belum aktif. Jalankan ml_services lebih dulu.',
    );
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    console.error('ml_services menolak permintaan:', json);
    throw new ServerError('Layanan prediksi gagal memproses data.');
  }
  return json;
}

// Meramal omzet `hari` hari ke depan, dihitung dari hari terakhir yang ada di
// rekap_harian. Model memakai nilai kemarin (lag) sebagai bahan, jadi hasil
// ramalan hari ke-1 dipakai lagi untuk meramal hari ke-2, dan seterusnya.
// Makin jauh harinya, makin kasar hasilnya.
export async function ramalOmzet(hari) {
  const riwayat = await repo.ambilRiwayatRekap(JUMLAH_RIWAYAT);
  if (riwayat.length === 0) return null;

  const terakhir = riwayat[riwayat.length - 1];
  const baris = [...riwayat];
  const hasil = [];
  let info = {};

  for (let i = 1; i <= hari; i += 1) {
    const tanggal = geserHari(terakhir.tanggal, i);
    // total_sistem null: nilai hari yang diramal tidak boleh ikut jadi bahan
    baris.push({
      tanggal,
      total_sistem: null,
      hari_hujan: false,
      libur_kuliah: terakhir.libur_kuliah,
      status_data: 'lengkap',
      status_tutup: false,
    });

    const ml = await panggilModel(baris);
    info = ml;
    const estimasi = ml.predictions[ml.predictions.length - 1].estimasi_nilai;

    // Hasil ramalan jadi "kemarin" bagi hari berikutnya
    baris[baris.length - 1].total_sistem = estimasi;
    hasil.push({ tanggal, hari: namaHari(tanggal), estimasi_omzet: estimasi });
  }

  return {
    data_terakhir: terakhir.tanggal,
    model: info.model_name,
    galat_rata_rata_persen: info.test_metrics?.mape ?? null,
    galat_rata_rata_rupiah: info.test_metrics?.mae
      ? Math.round(info.test_metrics.mae)
      : null,
    asumsi: [
      'Tidak hujan',
      terakhir.libur_kuliah
        ? 'Masih masa libur kuliah'
        : 'Bukan masa libur kuliah',
      'Toko buka setiap hari',
    ],
    total_estimasi: Math.round(hasil.reduce((j, h) => j + h.estimasi_omzet, 0)),
    prediksi: hasil,
  };
}
