import { ServerError } from '../../exceptions/index.js';
import { geserHari } from '../../utils/tanggal.js';
import * as repo from './repositories/forecast-repositories.js';

const ML_SERVICE_URL = (
  process.env.ML_SERVICE_URL ||
  process.env.FORECAST_API_URL ||
  'http://127.0.0.1:8000'
).replace(/\/+$/, '');
const BATAS_WAKTU_MS = 15000;
const JUMLAH_RIWAYAT = 45;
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

export async function ramalOmzet(hari, kondisi = []) {
  const riwayat = await repo.ambilRiwayatRekap(JUMLAH_RIWAYAT);
  if (riwayat.length === 0) return null;

  const terakhir = riwayat[riwayat.length - 1];
  const baris = [...riwayat];
  const kondisiPerHari = new Map(kondisi.map((k) => [k.hari_ke, k]));
  const hasil = [];
  let info = {};

  for (let i = 1; i <= hari; i += 1) {
    const tanggal = geserHari(terakhir.tanggal, i);
    const k = kondisiPerHari.get(i);
    const hujan = k?.hari_hujan ?? false;
    const liburKuliah = k?.libur_kuliah ?? terakhir.libur_kuliah;
    const tutup = k?.tutup ?? false;

    baris.push({
      tanggal,
      total_sistem: null,
      hari_hujan: hujan,
      libur_kuliah: liburKuliah,
      status_data: tutup ? 'tutup' : 'lengkap',
      status_tutup: tutup,
    });

    const ml = await panggilModel(baris);
    info = ml;
    const estimasi = ml.predictions[ml.predictions.length - 1].estimasi_nilai;

    baris[baris.length - 1].total_sistem = estimasi;
    hasil.push({
      tanggal,
      hari: namaHari(tanggal),
      estimasi_omzet: estimasi,
      hujan,
      libur_kuliah: liburKuliah,
      tutup,
    });
  }

  const ada = (kunci) => hasil.some((h) => h[kunci]);

  return {
    data_terakhir: terakhir.tanggal,
    model: info.model_name,
    galat_rata_rata_persen: info.test_metrics?.mape ?? null,
    galat_rata_rata_rupiah: info.test_metrics?.mae
      ? Math.round(info.test_metrics.mae)
      : null,
    asumsi: [
      ada('hujan') ? 'Ada hari hujan' : 'Tidak hujan',
      ada('libur_kuliah') ? 'Ada hari libur kuliah' : 'Bukan masa libur kuliah',
      ada('tutup') ? 'Ada hari gerai tutup' : 'Toko buka setiap hari',
    ],
    total_estimasi: Math.round(hasil.reduce((j, h) => j + h.estimasi_omzet, 0)),
    prediksi: hasil,
  };
}

// Bentuk keluaran disamakan dengan perkiraan-service.js agar panel
// "Perkiraan omzet 7 hari" di dashboard bisa memakainya tanpa diubah.
export async function ramalSkenario(hari, kondisi) {
  const d = await ramalOmzet(hari, kondisi);
  if (!d) return null;

  return {
    label: 'Estimasi',
    keterangan: 'Data contoh',
    model: d.model,
    versi: null,
    data_terakhir: d.data_terakhir,
    sumber_data: null,
    total: d.total_estimasi,
    prediksi: d.prediksi.map((p) => ({
      tanggal: p.tanggal,
      hari: p.hari,
      omzet: p.estimasi_omzet,
      hujan: p.hujan,
      libur_kuliah: p.libur_kuliah,
      tutup: p.tutup,
    })),
  };
}
