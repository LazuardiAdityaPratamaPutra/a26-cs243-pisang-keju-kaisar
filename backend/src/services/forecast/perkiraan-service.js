import { ServerError } from '../../exceptions/index.js';

const BATAS_WAKTU_MS = 20000;
const UMUR_CACHE_MS = 10 * 60 * 1000;
const PESAN_TIDAK_TERSEDIA =
  'Layanan perkiraan sedang tidak tersedia. Coba lagi sebentar.';

let cache = null;

const alamatApi = () =>
  (
    process.env.FORECAST_API_URL ||
    'https://web-production-3699fe4b.up.railway.app'
  ).replace(/\/+$/, '');

function rapikan(json) {
  const baris = Array.isArray(json?.forecast) ? json.forecast : [];
  const prediksi = baris.map((b) => ({
    tanggal: b.tanggal,
    hari: b.hari,
    omzet: Number(b.prediksi_penjualan),
    hujan: Boolean(b.hari_hujan),
    libur_kuliah: Boolean(b.libur_kuliah),
    tutup: Boolean(b.is_closed),
  }));

  const rusak =
    prediksi.length === 0 ||
    prediksi.some((p) => !p.tanggal || !p.hari || !Number.isFinite(p.omzet));
  if (rusak) return null;

  return {
    label: json.label ?? 'Estimasi',
    keterangan: json.keterangan_data ?? 'Data contoh',
    model: json.model_name ?? null,
    versi: json.version ?? null,
    data_terakhir: json.history_terakhir ?? null,
    sumber_data: json.sumber_data ?? null,
    total: prediksi.reduce((jml, p) => jml + p.omzet, 0),
    prediksi,
  };
}

export async function ambilPerkiraan7Hari() {
  if (cache && Date.now() - cache.waktu < UMUR_CACHE_MS) return cache.data;

  let res;
  try {
    res = await fetch(`${alamatApi()}/forecast/default`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(BATAS_WAKTU_MS),
    });
  } catch (err) {
    console.error('API perkiraan tidak dapat dihubungi:', err.message);
    throw new ServerError(PESAN_TIDAK_TERSEDIA);
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    console.error('API perkiraan menolak permintaan:', res.status, json);
    throw new ServerError(PESAN_TIDAK_TERSEDIA);
  }

  const data = rapikan(json);
  if (!data) {
    console.error('Bentuk respons API perkiraan tidak dikenal:', json);
    throw new ServerError(
      'Layanan perkiraan mengirim data yang tidak bisa dibaca.',
    );
  }

  cache = { waktu: Date.now(), data };
  return data;
}
