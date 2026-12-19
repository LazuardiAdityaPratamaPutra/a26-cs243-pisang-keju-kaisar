import { InvariantError, NotFoundError } from '../../../exceptions/index.js';
import tangani from '../../../utils/tangani.js';
import { hariIniWIB } from '../../../utils/tanggal.js';
import * as repo from '../repositories/tutup-hari-repositories.js';

const TANGGAL_MULAI = '2026-11-01';

export const lihatTotal = tangani(
  'Gagal memuat total hari ini. Coba lagi.',
  async (req, res) => {
    const tanggal = req.valid.query.tanggal || (await hariIniWIB());

    const total = await repo.ambilTotal(tanggal);
    const rincian = await repo.ambilRincianPerMenu(tanggal);
    const ditutup = await repo.sudahDitutup(tanggal);

    res.json({
      data: {
        tanggal,
        total_sistem: total.total_sistem,
        jumlah_transaksi: total.jumlah_transaksi,
        rincian,
        sudah_ditutup: ditutup,
      },
    });
  },
);

export const tutupHari = tangani(
  'Gagal menyimpan rekap. Coba lagi.',
  async (req, res) => {
    const {
      tanggal,
      uang_hitungan: uang,
      hari_hujan: hariHujan,
      libur_kuliah: liburKuliah,
    } = req.valid.body;

    const hariIni = await hariIniWIB();
    if (tanggal < TANGGAL_MULAI || tanggal > hariIni) {
      throw new InvariantError(
        `Tanggal hanya boleh dari ${TANGGAL_MULAI} sampai hari ini.`,
        'TANGGAL_DI_LUAR_RENTANG',
      );
    }

    const { total_sistem: totalSistem } = await repo.ambilTotal(tanggal);
    const selisih = uang - totalSistem;

    const data = await repo.simpanRekap({
      tanggal,
      totalSistem,
      uang,
      selisih,
      statusTutup: selisih === 0 ? 'Sesuai' : 'Selisih',
      hujan: hariHujan === true,
      liburKuliah: liburKuliah === true,
    });

    res.json({ pesan: 'Rekap tersimpan.', data });
  },
);

export const lihatRekap = tangani(
  'Gagal memuat rekap. Coba lagi.',
  async (req, res) => {
    const data = await repo.ambilRekap(req.valid.params.tanggal);
    if (!data) {
      throw new NotFoundError('Rekap untuk tanggal ini belum tersimpan.');
    }
    res.json({ data });
  },
);
