import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

const galat = (res, status, kode, pesan) =>
  res.status(status).json({ error: { kode, pesan } });

router.get('/menu', async (req, res) => {
  try {
    const menu = await pool.query(
      'SELECT id, nama, harga FROM menu ORDER BY id',
    );
    const topping = await pool.query(
      'SELECT id, nama, harga FROM topping ORDER BY id',
    );
    res.json({ menu: menu.rows, topping: topping.rows });
  } catch (err) {
    console.error(err);
    galat(res, 500, 'SERVER_ERROR', 'Gagal memuat menu. Coba lagi.');
  }
});

const MAKS_BARIS = 30;

router.post('/sales', async (req, res) => {
  let client;
  try {
    const body = req.body ?? {};
    const mentah = Array.isArray(body.items) ? body.items : [body];

    if (mentah.length === 0) {
      return galat(
        res,
        400,
        'INPUT_TIDAK_VALID',
        'Pilih menu terlebih dahulu.',
      );
    }
    if (mentah.length > MAKS_BARIS) {
      return galat(
        res,
        400,
        'INPUT_TIDAK_VALID',
        `Satu pesanan maksimal ${MAKS_BARIS} baris.`,
      );
    }
    const baris = [];
    for (const item of mentah) {
      const menuId = Number(item?.menu_id);
      if (!Number.isInteger(menuId) || menuId <= 0) {
        return galat(
          res,
          400,
          'INPUT_TIDAK_VALID',
          'Pilih menu terlebih dahulu.',
        );
      }

      const qty = Number(item?.jumlah);
      if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
        return galat(
          res,
          400,
          'INPUT_TIDAK_VALID',
          'Jumlah harus angka bulat antara 1 dan 99.',
        );
      }

      let toppingId = null;
      const tpMentah = item?.topping_id;
      if (tpMentah !== undefined && tpMentah !== null && tpMentah !== '') {
        toppingId = Number(tpMentah);
        if (!Number.isInteger(toppingId) || toppingId <= 0) {
          return galat(res, 400, 'INPUT_TIDAK_VALID', 'Topping tidak valid.');
        }
      }
      baris.push({ menuId, toppingId, qty });
    }

    // Harga selalu diambil dari database, bukan dari frontend
    const idMenu = [...new Set(baris.map((b) => b.menuId))];
    const idTopping = [
      ...new Set(baris.map((b) => b.toppingId).filter((x) => x !== null)),
    ];
    const menu = await pool.query(
      'SELECT id, harga FROM menu WHERE id = ANY($1::int[])',
      [idMenu],
    );
    const hargaMenu = new Map(menu.rows.map((r) => [r.id, r.harga]));
    const topping = await pool.query(
      'SELECT id, harga FROM topping WHERE id = ANY($1::int[])',
      [idTopping],
    );
    const hargaTp = new Map(topping.rows.map((r) => [r.id, r.harga]));

    for (const b of baris) {
      if (!hargaMenu.has(b.menuId)) {
        return galat(res, 400, 'INPUT_TIDAK_VALID', 'Menu tidak ditemukan.');
      }
      if (b.toppingId !== null && !hargaTp.has(b.toppingId)) {
        return galat(res, 400, 'INPUT_TIDAK_VALID', 'Topping tidak ditemukan.');
      }
    }

    // Semua baris disimpan sekaligus: kalau satu gagal, tidak ada yang tersimpan.
    client = await pool.connect();
    await client.query('BEGIN');
    const tersimpan = [];
    for (const b of baris) {
      const hargaSatuan = hargaMenu.get(b.menuId);
      const hargaTopping = b.toppingId === null ? 0 : hargaTp.get(b.toppingId);
      const total = b.qty * (hargaSatuan + hargaTopping);
      const hasil = await client.query(
        `INSERT INTO transaksi
           (id_transaksi, tanggal, jam, menu_id, topping_id, jumlah,
            harga_satuan, harga_topping, total, status, sumber)
         VALUES
           ('TRX-' || lpad(nextval('seq_transaksi')::text, 6, '0'),
            (now() AT TIME ZONE 'Asia/Jakarta')::date,
            (now() AT TIME ZONE 'Asia/Jakarta')::time(0),
            $1, $2, $3, $4, $5, $6, 'selesai', 'aplikasi')
         RETURNING id_transaksi, to_char(tanggal, 'YYYY-MM-DD') AS tanggal,
                   to_char(jam, 'HH24:MI') AS jam, menu_id, topping_id,
                   jumlah, harga_satuan, harga_topping, total, status`,
        [b.menuId, b.toppingId, b.qty, hargaSatuan, hargaTopping, total],
      );
      tersimpan.push(hasil.rows[0]);
    }
    await client.query('COMMIT');

    res.status(201).json({
      pesan: 'Penjualan tersimpan.',
      total: tersimpan.reduce((jml, r) => jml + r.total, 0),
      data: tersimpan,
    });
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error(err);
    galat(res, 500, 'SERVER_ERROR', 'Gagal menyimpan penjualan. Coba lagi.');
  } finally {
    if (client) client.release();
  }
});

router.get('/sales', async (req, res) => {
  try {
    let tanggal = req.query.tanggal;
    if (tanggal !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
      return galat(
        res,
        400,
        'PARAMETER_TIDAK_VALID',
        'Format tanggal harus YYYY-MM-DD.',
      );
    }
    if (tanggal === undefined) {
      const hari = await pool.query(
        `SELECT to_char((now() AT TIME ZONE 'Asia/Jakarta')::date, 'YYYY-MM-DD') AS hari`,
      );
      tanggal = hari.rows[0].hari;
    }

    const hasil = await pool.query(
      `SELECT t.id_transaksi, to_char(t.jam, 'HH24:MI') AS jam, m.nama AS menu,
              tp.nama AS topping, t.jumlah, t.total, t.status
       FROM transaksi t
       JOIN menu m ON m.id = t.menu_id
       LEFT JOIN topping tp ON tp.id = t.topping_id
       WHERE t.tanggal = $1::date
       ORDER BY t.jam DESC NULLS LAST, t.id_transaksi DESC`,
      [tanggal],
    );

    const selesai = hasil.rows.filter((r) => r.status === 'selesai');
    const totalHari = selesai.reduce((jml, r) => jml + r.total, 0);

    res.json({
      tanggal,
      total_hari: totalHari,
      jumlah_transaksi: selesai.length,
      data: hasil.rows,
    });
  } catch (err) {
    if (err.code && err.code.startsWith('22')) {
      return galat(res, 400, 'PARAMETER_TIDAK_VALID', 'Tanggal tidak valid.');
    }
    console.error(err);
    galat(res, 500, 'SERVER_ERROR', 'Gagal memuat riwayat. Coba lagi.');
  }
});

const KOLOM_HASIL =
  "id_transaksi, to_char(tanggal, 'YYYY-MM-DD') AS tanggal, to_char(jam, 'HH24:MI') AS jam, menu_id, topping_id, jumlah, harga_satuan, harga_topping, total, status";

const ambilCatatan = async (res, id) => {
  const { rows } = await pool.query(
    'SELECT id_transaksi, sumber, status FROM transaksi WHERE id_transaksi = $1',
    [id],
  );
  if (rows.length === 0) {
    galat(res, 404, 'TIDAK_DITEMUKAN', 'Catatan penjualan tidak ditemukan.');
    return null;
  }
  if (rows[0].sumber !== 'aplikasi') {
    galat(
      res,
      403,
      'DATA_CONTOH_DILINDUNGI',
      'Data contoh tidak boleh diubah atau dihapus.',
    );
    return null;
  }
  return rows[0];
};

router.put('/sales/:id', async (req, res) => {
  try {
    const qty = Number(req.body?.jumlah);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return galat(
        res,
        400,
        'INPUT_TIDAK_VALID',
        'Jumlah harus angka bulat antara 1 dan 99.',
      );
    }
    const catatan = await ambilCatatan(res, req.params.id);
    if (!catatan) return;
    if (catatan.status !== 'selesai') {
      return galat(
        res,
        400,
        'STATUS_TIDAK_VALID',
        'Catatan yang sudah dibatalkan tidak bisa diubah.',
      );
    }
    const hasil = await pool.query(
      `UPDATE transaksi
      SET jumlah = $1, total =$1 * (harga_satuan + harga_topping)
      WHERE id_transaksi = $2 AND status = 'selesai'
      RETURNING ${KOLOM_HASIL}`,
      [qty, req.params.id],
    );
    res.json({ pesan: 'Jumlah diperbarui.', data: hasil.rows[0] });
  } catch (err) {
    console.error(err);
    galat(res, 500, 'SERVER_ERROR', 'Gagal mengubah catatan. Coba lagi.');
  }
});

router.delete('/sales/:id', async (req, res) => {
  try {
    const catatan = await ambilCatatan(res, req.params.id);
    if (!catatan) return;
    await pool.query('DELETE FROM transaksi WHERE id_transaksi = $1', [
      req.params.id,
    ]);
    res.json({ pesan: 'Catatan dihapus.' });
  } catch (err) {
    console.error(err);
    galat(res, 500, 'SERVER_ERROR', 'Gagal menghapus catatan. Coba lagi.');
  }
});

router.post('/sales/:id/cancel', async (req, res) => {
  try {
    const catatan = await ambilCatatan(res, req.params.id);
    if (!catatan) return;
    if (catatan.status === 'batal') {
      return galat(
        res,
        400,
        'STATUS_TIDAK_VALID',
        'Catatan ini sudah dibatalkan sebelumnya.',
      );
    }
    const hasil = await pool.query(
      `UPDATE transaksi SET status = 'batal'
      WHERE id_transaksi = $1 AND status = 'selesai'
      RETURNING ${KOLOM_HASIL}`,
      [req.params.id],
    );
    res.json({ pesan: 'Catatan dibatalkan.', data: hasil.rows[0] });
  } catch (err) {
    console.error(err);
    galat(res, 500, 'SERVER_ERROR', 'Gagal membatalkan catatan. Coba lagi.');
  }
});

export default router;
