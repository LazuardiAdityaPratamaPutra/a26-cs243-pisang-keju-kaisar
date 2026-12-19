import {
  AuthorizationError,
  InvariantError,
  NotFoundError,
} from '../../../exceptions/index.js';
import tangani from '../../../utils/tangani.js';
import { hariIniWIB } from '../../../utils/tanggal.js';
import * as repo from '../repositories/penjualan-repositories.js';

async function ambilCatatanAplikasi(id) {
  const catatan = await repo.ambilCatatan(id);
  if (!catatan) {
    throw new NotFoundError('Catatan penjualan tidak ditemukan.');
  }
  if (catatan.sumber !== 'aplikasi') {
    throw new AuthorizationError(
      'Data contoh tidak boleh diubah atau dihapus.',
      'DATA_CONTOH_DILINDUNGI',
    );
  }
  return catatan;
}

export const ambilMenu = tangani(
  'Gagal memuat menu. Coba lagi.',
  async (req, res) => {
    res.json(await repo.ambilMenuDanTopping());
  },
);

export const simpanPenjualan = tangani(
  'Gagal menyimpan penjualan. Coba lagi.',
  async (req, res) => {
    const { items } = req.valid.body;

    const idMenu = [...new Set(items.map((i) => i.menu_id))];
    const idTopping = [
      ...new Set(items.map((i) => i.topping_id).filter((x) => x !== null)),
    ];
    const hargaMenu = await repo.ambilHargaMenu(idMenu);
    const hargaTopping = await repo.ambilHargaTopping(idTopping);

    const baris = items.map((i) => {
      if (!hargaMenu.has(i.menu_id)) {
        throw new InvariantError('Menu tidak ditemukan.');
      }
      if (i.topping_id !== null && !hargaTopping.has(i.topping_id)) {
        throw new InvariantError('Topping tidak ditemukan.');
      }
      const hargaSatuan = hargaMenu.get(i.menu_id);
      const hargaTp =
        i.topping_id === null ? 0 : hargaTopping.get(i.topping_id);
      return {
        menuId: i.menu_id,
        toppingId: i.topping_id,
        jumlah: i.jumlah,
        hargaSatuan,
        hargaTopping: hargaTp,
        total: i.jumlah * (hargaSatuan + hargaTp),
      };
    });

    const tersimpan = await repo.simpanPesanan(baris);

    res.status(201).json({
      pesan: 'Penjualan tersimpan.',
      total: tersimpan.reduce((jml, r) => jml + r.total, 0),
      data: tersimpan,
    });
  },
);

export const ambilRiwayat = tangani(
  'Gagal memuat riwayat. Coba lagi.',
  async (req, res) => {
    const tanggal = req.valid.query.tanggal ?? (await hariIniWIB());

    let data;
    try {
      data = await repo.ambilRiwayat(tanggal);
    } catch (err) {
      if (err.code && err.code.startsWith('22')) {
        throw new InvariantError(
          'Tanggal tidak valid.',
          'PARAMETER_TIDAK_VALID',
        );
      }
      throw err;
    }

    const selesai = data.filter((r) => r.status === 'selesai');
    res.json({
      tanggal,
      total_hari: selesai.reduce((jml, r) => jml + r.total, 0),
      jumlah_transaksi: selesai.length,
      data,
    });
  },
);

export const ubahJumlah = tangani(
  'Gagal mengubah catatan. Coba lagi.',
  async (req, res) => {
    const catatan = await ambilCatatanAplikasi(req.params.id);
    if (catatan.status !== 'selesai') {
      throw new InvariantError(
        'Catatan yang sudah dibatalkan tidak bisa diubah.',
        'STATUS_TIDAK_VALID',
      );
    }
    const data = await repo.ubahJumlah(req.params.id, req.valid.body.jumlah);
    res.json({ pesan: 'Jumlah diperbarui.', data });
  },
);

export const hapusCatatan = tangani(
  'Gagal menghapus catatan. Coba lagi.',
  async (req, res) => {
    await ambilCatatanAplikasi(req.params.id);
    await repo.hapusCatatan(req.params.id);
    res.json({ pesan: 'Catatan dihapus.' });
  },
);

export const batalkanCatatan = tangani(
  'Gagal membatalkan catatan. Coba lagi.',
  async (req, res) => {
    const catatan = await ambilCatatanAplikasi(req.params.id);
    if (catatan.status === 'batal') {
      throw new InvariantError(
        'Catatan ini sudah dibatalkan sebelumnya.',
        'STATUS_TIDAK_VALID',
      );
    }
    const data = await repo.batalkanCatatan(req.params.id);
    res.json({ pesan: 'Catatan dibatalkan.', data });
  },
);
