import { pool } from '../../../db.js';

const KOLOM_HASIL =
  "id_transaksi, to_char(tanggal, 'YYYY-MM-DD') AS tanggal, to_char(jam, 'HH24:MI') AS jam, menu_id, topping_id, jumlah, harga_satuan, harga_topping, total, status";

export async function ambilMenuDanTopping() {
  const menu = await pool.query('SELECT id, nama, harga FROM menu ORDER BY id');
  const topping = await pool.query(
    'SELECT id, nama, harga FROM topping ORDER BY id',
  );
  return { menu: menu.rows, topping: topping.rows };
}

export async function ambilHargaMenu(ids) {
  const r = await pool.query(
    'SELECT id, harga FROM menu WHERE id = ANY($1::int[])',
    [ids],
  );
  return new Map(r.rows.map((x) => [x.id, x.harga]));
}

export async function ambilHargaTopping(ids) {
  const r = await pool.query(
    'SELECT id, harga FROM topping WHERE id = ANY($1::int[])',
    [ids],
  );
  return new Map(r.rows.map((x) => [x.id, x.harga]));
}

// Tanggal dan jam dihitung di database dengan zona waktu WIB
export async function simpanPesanan(baris) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const tersimpan = [];
    for (const b of baris) {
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
        [
          b.menuId,
          b.toppingId,
          b.jumlah,
          b.hargaSatuan,
          b.hargaTopping,
          b.total,
        ],
      );
      tersimpan.push(hasil.rows[0]);
    }
    await client.query('COMMIT');
    return tersimpan;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function ambilRiwayat(tanggal) {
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
  return hasil.rows;
}

export async function ambilCatatan(id) {
  const { rows } = await pool.query(
    'SELECT id_transaksi, sumber, status FROM transaksi WHERE id_transaksi = $1',
    [id],
  );
  return rows[0] ?? null;
}

export async function ubahJumlah(id, jumlah) {
  const hasil = await pool.query(
    `UPDATE transaksi
    SET jumlah = $1, total =$1 * (harga_satuan + harga_topping)
    WHERE id_transaksi = $2 AND status = 'selesai'
    RETURNING ${KOLOM_HASIL}`,
    [jumlah, id],
  );
  return hasil.rows[0];
}

export async function batalkanCatatan(id) {
  const hasil = await pool.query(
    `UPDATE transaksi SET status = 'batal'
    WHERE id_transaksi = $1 AND status = 'selesai'
    RETURNING ${KOLOM_HASIL}`,
    [id],
  );
  return hasil.rows[0];
}

export async function hapusCatatan(id) {
  await pool.query('DELETE FROM transaksi WHERE id_transaksi = $1', [id]);
}
