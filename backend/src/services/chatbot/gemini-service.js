import { GoogleGenAI, Type } from '@google/genai';
import { ServerError } from '../../exceptions/index.js';
import { hariIniWIB } from '../../utils/tanggal.js';
import * as dashboard from '../dashboard/repositories/dashboard-repositories.js';
import { MAKS_HARI, ramalOmzet } from '../forecast/forecast-service.js';
import * as repo from './repositories/chatbot-repositories.js';
import { MAKS_RIWAYAT } from './validator/schema.js';

const MODEL_BAWAAN = 'gemini-3.8-flash';
const MAKS_PUTARAN = 6; // batas bolak-balik model <-> tool dalam satu pertanyaan
const MAKS_HARI_TREN = 62; // tren harian dibatasi sekitar dua bulan
const BATAS_WAKTU_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 45000;

// ---------------------------------------------------------------- tool

const tanggal = (deskripsi) => ({
  type: Type.STRING,
  description: `${deskripsi} Format YYYY-MM-DD.`,
});
const rentang = {
  tanggalMulai: tanggal('Tanggal awal. Kosongkan untuk memakai seluruh data.'),
  tanggalAkhir: tanggal('Tanggal akhir. Kosongkan untuk memakai seluruh data.'),
};

const tools = [
  {
    functionDeclarations: [
      {
        name: 'getRingkasanPenjualan',
        description:
          'Total omzet, total porsi, jumlah transaksi, serta rata-rata omzet dan transaksi per hari pada suatu periode.',
        parameters: { type: Type.OBJECT, properties: rentang },
      },
      {
        name: 'getMenuTerlaris',
        description:
          'Daftar menu terlaris beserta porsi, omzet, dan persen porsinya.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            ...rentang,
            urut: {
              type: Type.STRING,
              description: "Urutkan berdasarkan 'porsi' (bawaan) atau 'omzet'.",
            },
            limit: {
              type: Type.INTEGER,
              description: 'Jumlah menu yang ditampilkan, bawaan 5.',
            },
          },
        },
      },
      {
        name: 'getTopping',
        description:
          'Topping yang paling sering dipilih, serta persentase transaksi yang memakai topping.',
        parameters: { type: Type.OBJECT, properties: rentang },
      },
      {
        name: 'getJamRamai',
        description:
          'Rata-rata jumlah transaksi per hari di setiap jam, untuk melihat jam paling ramai.',
        parameters: { type: Type.OBJECT, properties: rentang },
      },
      {
        name: 'getPerbandinganHujan',
        description:
          'Perbandingan rata-rata transaksi dan omzet per hari antara hari hujan dan tidak hujan (di luar libur kuliah).',
        parameters: { type: Type.OBJECT, properties: rentang },
      },
      {
        name: 'getTrenMingguan',
        description:
          'Omzet dan porsi per minggu penuh (Senin sampai Minggu) pada suatu periode, untuk melihat naik turunnya penjualan.',
        parameters: { type: Type.OBJECT, properties: rentang },
      },
      {
        name: 'getTrenHarian',
        description: `Omzet, porsi, dan transaksi per hari. Rentang maksimal ${MAKS_HARI_TREN} hari, dan tanggal wajib diisi.`,
        parameters: {
          type: Type.OBJECT,
          properties: {
            tanggalMulai: tanggal('Tanggal awal.'),
            tanggalAkhir: tanggal('Tanggal akhir.'),
          },
          required: ['tanggalMulai', 'tanggalAkhir'],
        },
      },
      {
        name: 'getRekapHarianDanSelisih',
        description:
          'Rekap harian: status data (lengkap, tutup, hilang, sebagian), hari hujan, libur kuliah, uang hasil hitungan, dan selisih kas.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            ...rentang,
            hanyaAdaSelisih: {
              type: Type.BOOLEAN,
              description: 'Jika true, hanya hari yang selisih kasnya bukan 0.',
            },
          },
        },
      },
      {
        name: 'getPrediksiOmzet',
        description: `Prediksi omzet beberapa hari ke depan (1 sampai ${MAKS_HARI}), dihitung dari hari terakhir yang ada di data. Memakai model machine learning.`,
        parameters: {
          type: Type.OBJECT,
          properties: {
            hari: {
              type: Type.INTEGER,
              description: 'Jumlah hari yang diprediksi, bawaan 7.',
            },
          },
        },
      },
    ],
  },
];

function tanggalValid(teks) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(teks)) return false;
  const d = new Date(`${teks}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === teks;
}

const selisihHari = (dari, sampai) =>
  (new Date(`${sampai}T00:00:00Z`) - new Date(`${dari}T00:00:00Z`)) /
    86_400_000 +
  1;

async function tentukanPeriode({ tanggalMulai, tanggalAkhir }) {
  const penuh = await dashboard.ambilRentangData();
  const dari = tanggalMulai || penuh.dari;
  const sampai = tanggalAkhir || penuh.sampai;

  if (!dari || !sampai) return { galat: 'Belum ada data penjualan.' };
  if (!tanggalValid(dari) || !tanggalValid(sampai)) {
    return { galat: 'Format tanggal harus YYYY-MM-DD.' };
  }
  if (dari > sampai) {
    return { galat: 'Tanggal mulai tidak boleh setelah tanggal akhir.' };
  }
  return { dari, sampai };
}

// Pola yang sama untuk tool yang hanya butuh periode lalu satu query
async function denganPeriode(args, ambil, { maksHari } = {}) {
  const p = await tentukanPeriode(args);
  if (p.galat) return { galat: p.galat };
  if (maksHari && selisihHari(p.dari, p.sampai) > maksHari) {
    return { galat: `Rentang terlalu panjang, maksimal ${maksHari} hari.` };
  }
  const data = await ambil(p.dari, p.sampai);
  return { periode: { dari: p.dari, sampai: p.sampai }, data };
}

const jepit = (nilai, min, maks, bawaan) => {
  const n = Number.isFinite(Number(nilai)) ? Math.trunc(Number(nilai)) : bawaan;
  return Math.min(maks, Math.max(min, n));
};

async function jalankanTool(nama, args) {
  try {
    switch (nama) {
      case 'getRingkasanPenjualan':
        return await denganPeriode(args, dashboard.ambilRingkasan);

      case 'getMenuTerlaris': {
        const urut = args.urut === 'omzet' ? 'omzet' : 'porsi';
        const limit = jepit(args.limit, 1, 11, 5);
        return await denganPeriode(args, async (dari, sampai) =>
          (await dashboard.ambilMenuTerlaris(dari, sampai, urut)).slice(
            0,
            limit,
          ),
        );
      }

      case 'getTopping':
        return await denganPeriode(args, dashboard.ambilTopping);

      case 'getJamRamai':
        return await denganPeriode(args, dashboard.ambilJamRamai);

      case 'getPerbandinganHujan':
        return await denganPeriode(args, dashboard.ambilHujan);

      case 'getTrenMingguan':
        return await denganPeriode(args, dashboard.ambilTrenMingguan);

      case 'getTrenHarian':
        return await denganPeriode(args, dashboard.ambilTrenHarian, {
          maksHari: MAKS_HARI_TREN,
        });

      case 'getRekapHarianDanSelisih':
        return await denganPeriode(args, (dari, sampai) =>
          repo.ambilRekapHarian(dari, sampai, args.hanyaAdaSelisih === true),
        );

      case 'getPrediksiOmzet': {
        const data = await ramalOmzet(jepit(args.hari, 1, MAKS_HARI, 7));
        return (
          data ?? { galat: 'Belum ada data rekap harian untuk diprediksi.' }
        );
      }

      default:
        return { galat: `Tool tidak dikenal: ${nama}` };
    }
  } catch (err) {
    // Galat satu tool tidak boleh mematikan percakapan: laporkan ke model
    console.error(`Tool ${nama} gagal:`, err.message);
    return {
      galat:
        err instanceof ServerError
          ? err.message
          : 'Gagal mengambil data dari database.',
    };
  }
}

// ------------------------------------------------------------ percakapan

function buatInstruksi(hariIni, penuh) {
  return `Kamu adalah asisten pembukuan UMKM Pisang Keju Kaisar.
Hari ini ${hariIni} (WIB). Data penjualan yang tersedia: ${penuh.dari ?? '-'} sampai ${penuh.sampai ?? '-'}.
 
Aturan menjawab:
- Jawab dalam bahasa Indonesia yang jelas, ringkas, dan ramah.
- Semua angka harus berasal dari hasil tool. Jangan menebak. Kalau data tidak ada atau tool mengembalikan galat, katakan apa adanya.
- Hanya jawab hal yang berkaitan dengan penjualan, pembukuan, dan prediksi usaha ini. Untuk hal lain, tolak dengan sopan.
- Tulis Rupiah dengan titik pemisah, contoh Rp1.250.000.
- Jangan pakai markdown (tanpa tanda bintang atau pagar). Untuk daftar, pakai baris baru berawalan "- ".
- Kalau pengguna menyebut periode seperti "bulan ini" atau "minggu lalu", ubah menjadi tanggal YYYY-MM-DD berdasarkan tanggal hari ini. Kalau periode tidak disebut, pakai seluruh data.
- Kalau periode yang diminta di luar rentang data, beri tahu bahwa data hanya tersedia sampai tanggal terakhir di atas.
- Kalau ada hari dengan status_data selain 'lengkap' (hilang, sebagian, tutup), sebutkan catatan itu.
- Hasil getPrediksiOmzet hanyalah estimasi. Sebutkan bahwa bisa meleset (sebut galat rata-rata modelnya) dan asumsi yang dipakai.`;
}

let klien = null;
function ambilKlien() {
  if (!process.env.GEMINI_API_KEY) {
    throw new ServerError(
      'Asisten belum siap: GEMINI_API_KEY belum diisi di backend.',
    );
  }
  klien ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return klien;
}

// Paket gratis Gemini punya batas permintaan per hari per model
const kuotaHarianHabis = (err) => /PerDay|per day/i.test(String(err?.message));

// Tanpa batas ini, koneksi ke Google yang macet membuat chat menggantung selamanya
function denganBatasWaktu(janji, ms) {
  let pewaktu;
  const habis = new Promise((_, tolak) => {
    pewaktu = setTimeout(() => {
      const err = new Error(`Gemini tidak merespons dalam ${ms} ms`);
      err.status = 'TIMEOUT';
      tolak(err);
    }, ms);
  });
  return Promise.race([janji, habis]).finally(() => clearTimeout(pewaktu));
}

const tidur = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

// Gemini kadang sibuk (503) atau membatasi permintaan (429): coba lagi dengan jeda
async function buatKonten(ai, params, maksUlang = 3) {
  for (let percobaan = 0; ; percobaan += 1) {
    try {
      const mulai = Date.now();
      console.log(`[chat] menghubungi Gemini (${params.model})...`);
      const hasil = await denganBatasWaktu(
        ai.models.generateContent(params),
        BATAS_WAKTU_MS,
      );
      console.log(`[chat] Gemini menjawab dalam ${Date.now() - mulai} ms`);
      return hasil;
    } catch (err) {
      const status = err?.status ?? err?.error?.code;
      // Kuota harian habis tidak akan pulih dalam hitungan detik: jangan diulang
      const bisaUlang =
        status === 503 || (status === 429 && !kuotaHarianHabis(err));
      if (!bisaUlang || percobaan >= maksUlang) throw err;
      await tidur(Math.min(1000 * 2 ** percobaan, 8000) + Math.random() * 300);
    }
  }
}

function jadikanServerError(err) {
  if (err instanceof ServerError) return err;
  console.error('Gemini gagal:', err?.message ?? err);
  const status = err?.status ?? err?.error?.code;
  if (status === 'TIMEOUT') {
    return new ServerError(
      'Gemini tidak merespons. Periksa koneksi internet, lalu coba lagi.',
    );
  }
  if (status === 429) {
    return new ServerError(
      kuotaHarianHabis(err)
        ? 'Kuota harian Gemini habis. Coba lagi nanti, atau ganti GEMINI_MODEL / GEMINI_API_KEY di backend.'
        : 'Terlalu banyak permintaan ke Gemini. Tunggu sebentar lalu coba lagi.',
    );
  }
  if (status === 400 || status === 401 || status === 403 || status === 404) {
    return new ServerError(
      'Asisten tidak dapat diakses. Periksa GEMINI_API_KEY dan GEMINI_MODEL di backend.',
    );
  }
  return new ServerError('Asisten sedang sibuk. Coba lagi sebentar.');
}

// `ai` bisa diganti saat pengujian
export async function jalankanObrolan(prompt, riwayat, ai = ambilKlien()) {
  try {
    const [hariIni, penuh] = await Promise.all([
      hariIniWIB(),
      dashboard.ambilRentangData(),
    ]);

    const giliranUser = { role: 'user', parts: [{ text: prompt }] };
    const contents = [...riwayat, giliranUser];
    const params = {
      model: process.env.GEMINI_MODEL || MODEL_BAWAAN,
      contents,
      config: {
        systemInstruction: buatInstruksi(hariIni, penuh),
        tools,
        temperature: 0.2,
      },
    };

    let reply = '';
    for (let putaran = 0; putaran < MAKS_PUTARAN; putaran += 1) {
      const response = await buatKonten(ai, params);
      const bagian = response.candidates?.[0]?.content?.parts ?? [];
      const panggilan = bagian.filter((b) => b.functionCall);

      if (panggilan.length === 0) {
        reply = (response.text ?? '').trim();
        break;
      }

      contents.push({ role: 'model', parts: bagian });
      const hasil = [];
      for (const { functionCall } of panggilan) {
        const output = await jalankanTool(
          functionCall.name,
          functionCall.args ?? {},
        );
        hasil.push({
          functionResponse: {
            ...(functionCall.id && { id: functionCall.id }),
            name: functionCall.name,
            response: { output },
          },
        });
      }
      contents.push({ role: 'user', parts: hasil });
    }

    if (!reply) {
      reply =
        'Maaf, saya belum bisa menjawab itu. Coba tanyakan dengan kalimat yang lebih sederhana.';
    }

    // Riwayat yang disimpan hanya tanya-jawab berupa teks (tanpa data tool),
    // supaya ringkas dan data selalu diambil segar dari database.
    return {
      reply,
      history: [
        ...riwayat,
        giliranUser,
        { role: 'model', parts: [{ text: reply }] },
      ].slice(-MAKS_RIWAYAT),
    };
  } catch (err) {
    throw jadikanServerError(err);
  }
}

export { jalankanTool }; // dipakai pengujian
