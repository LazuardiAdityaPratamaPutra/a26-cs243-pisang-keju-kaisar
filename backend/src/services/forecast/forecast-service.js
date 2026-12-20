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
const JUMLAH_HARI_HISTORY = 7;

export const MAKS_HARI = 14;

function normalisasiTanggal(nilai) {
  if (!nilai) return null;
  if (nilai instanceof Date) {
    return nilai.toISOString().slice(0, 10);
  }
  const str = String(nilai).trim();
  const match = str.match(/^\d{4}-\d{2}-\d{2}/);
  if (match) return match[0];
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return str;
  return parsed.toISOString().slice(0, 10);
}

function bangunHistory7HariBerurutan(riwayat) {
  const byTanggal = new Map();

  for (const r of riwayat) {
    const tanggal = normalisasiTanggal(r.tanggal);
    if (!tanggal) continue;
    byTanggal.set(tanggal, { ...r, tanggal });
  }

  const tanggalTersedia = [...byTanggal.keys()].sort((a, b) =>
    a.localeCompare(b),
  );
  if (tanggalTersedia.length === 0) return [];

  const tanggalAkhir = tanggalTersedia[tanggalTersedia.length - 1];
  const barisTerakhir = byTanggal.get(tanggalAkhir);
  const tanggalMulai = geserHari(tanggalAkhir, -(JUMLAH_HARI_HISTORY - 1));

  const hasil = [];
  for (let i = 0; i < JUMLAH_HARI_HISTORY; i += 1) {
    const tanggal = i === 0 ? tanggalMulai : geserHari(tanggalMulai, i);
    const row = byTanggal.get(tanggal);

    hasil.push(
      row ?? {
        tanggal,
        total_sistem: 0,
        hari_hujan: false,
        libur_kuliah: barisTerakhir?.libur_kuliah ?? false,
        status_data: 'tutup',
        status_tutup: true,
      },
    );
  }

  return hasil;
}

async function panggilForecast(history, futureConditions) {
  let res;
  try {
    res = await fetch(`${ML_SERVICE_URL}/forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        history,
        future_conditions: futureConditions,
      }),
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

  const riwayat7Hari = bangunHistory7HariBerurutan(riwayat);
  if (riwayat7Hari.length === 0) return null;

  const terakhir = riwayat7Hari[riwayat7Hari.length - 1];
  const kondisiPerHari = new Map(kondisi.map((k) => [k.hari_ke, k]));

  // Map data database ke format HistoryItem di Railway
  const history = riwayat7Hari.map((r) => ({
    tanggal: r.tanggal,
    total_penjualan: Number(r.total_sistem ?? 0),
    hari_hujan: r.hari_hujan ? 1 : 0,
    libur_kuliah: r.libur_kuliah ? 1 : 0,
    is_closed: r.status_tutup || r.status_data === 'tutup' ? 1 : 0,
  }));

  // Map kondisi dari frontend ke format FutureCondition di Railway
  const futureConditions = [];
  for (let i = 1; i <= hari; i += 1) {
    const k = kondisiPerHari.get(i);
    futureConditions.push({
      hari_hujan: k?.hari_hujan ? 1 : 0,
      libur_kuliah: (k?.libur_kuliah ?? terakhir.libur_kuliah) ? 1 : 0,
      is_closed: k?.tutup ? 1 : 0,
    });
  }

  const ml = await panggilForecast(history, futureConditions);

  const hasil = (ml.forecast || []).map((p) => ({
    tanggal: p.tanggal,
    hari: p.hari,
    estimasi_omzet: p.prediksi_penjualan,
    hujan: Boolean(p.hari_hujan),
    libur_kuliah: Boolean(p.libur_kuliah),
    tutup: Boolean(p.is_closed),
  }));

  const ada = (kunci) => hasil.some((h) => h[kunci]);

  return {
    data_terakhir: ml.history_terakhir ?? terakhir.tanggal,
    model: ml.model_name,
    versi: ml.version ?? null,
    sumber_data: ml.sumber_data ?? null,
    label: ml.label ?? 'Estimasi',
    keterangan: ml.keterangan_data ?? 'Data contoh',
    galat_rata_rata_persen: null,
    galat_rata_rata_rupiah: null,
    asumsi: [
      ada('hujan') ? 'Ada hari hujan' : 'Tidak hujan',
      ada('libur_kuliah') ? 'Ada hari libur kuliah' : 'Bukan masa libur kuliah',
      ada('tutup') ? 'Ada hari gerai tutup' : 'Toko buka setiap hari',
    ],
    total_estimasi: Math.round(
      ml.total_prediksi_7_hari ??
        hasil.reduce((j, h) => j + h.estimasi_omzet, 0),
    ),
    prediksi: hasil,
  };
}

// Bentuk keluaran disamakan dengan perkiraan-service.js agar panel
// "Perkiraan omzet 7 hari" di dashboard bisa memakainya tanpa diubah.
export async function ramalSkenario(hari, kondisi) {
  const d = await ramalOmzet(hari, kondisi);
  if (!d) return null;

  return {
    label: d.label,
    keterangan: d.keterangan,
    model: d.model,
    versi: d.versi,
    data_terakhir: d.data_terakhir,
    sumber_data: d.sumber_data,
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