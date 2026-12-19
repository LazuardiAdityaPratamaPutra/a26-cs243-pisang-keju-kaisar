import { pool } from '../../../db.js';

export async function ambilTotal(tanggal) {
  const r = await pool.query(
    `SELECT COALESCE(SUM(total), 0):: int AS total_sistem,
        COUNT(*):: int AS jumlah_transaksi
        FROM transaksi
        WHERE tanggal = $1 AND status = 'selesai'`,
    [tanggal],
  );
  return r.rows[0];
}

export async function ambilRincianPerMenu(tanggal) {
  const r = await pool.query(
    `SELECT m.nama AS menu,
            SUM(t.jumlah)::int AS porsi,
            SUM(t.total)::int AS omzet
    FROM transaksi t 
    JOIN menu m ON m.id = t.menu_id
    WHERE t.tanggal = $1 AND t.status = 'selesai'
    GROUP BY m.nama
    ORDER BY omzet DESC`,
    [tanggal],
  );
  return r.rows;
}

export async function sudahDitutup(tanggal) {
  const r = await pool.query(
    `SELECT 1 FROM rekap_harian
    WHERE tanggal = $1 AND status_tutup IS NOT NULL`,
    [tanggal],
  );
  return r.rowCount > 0;
}

export async function simpanRekap({
  tanggal,
  totalSistem,
  uang,
  selisih,
  statusTutup,
  hujan,
  liburKuliah,
}) {
  const r = await pool.query(
    `INSERT INTO rekap_harian
       (tanggal, total_sistem, uang_hitungan, selisih, status_tutup, hari_hujan,
        libur_kuliah)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (tanggal) DO UPDATE SET
       total_sistem = EXCLUDED.total_sistem,
       uang_hitungan = EXCLUDED.uang_hitungan,
       selisih = EXCLUDED.selisih,
       status_tutup = EXCLUDED.status_tutup,
       hari_hujan = EXCLUDED.hari_hujan,
       libur_kuliah = EXCLUDED.libur_kuliah
     RETURNING to_char(tanggal, 'YYYY-MM-DD') AS tanggal, total_sistem,
               uang_hitungan, selisih, status_tutup, hari_hujan, libur_kuliah`,
    [tanggal, totalSistem, uang, selisih, statusTutup, hujan, liburKuliah],
  );
  return r.rows[0];
}

export async function ambilRekap(tanggal) {
  const r = await pool.query(
    `SELECT to_char(tanggal, 'YYYY-MM-DD') AS tanggal, total_sistem,
    uang_hitungan, selisih, status_tutup, hari_hujan, libur_kuliah
     FROM rekap_harian
     WHERE tanggal = $1`,
    [tanggal],
  );
  return r.rows[0] ?? null;
}
