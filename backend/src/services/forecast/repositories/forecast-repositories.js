import { pool } from '../../../db.js';

export async function ambilRiwayatRekap(jumlahHari) {
  const r = await pool.query(
    `SELECT to_char(tanggal, 'YYYY-MM-DD')        AS tanggal,
            COALESCE(total_sistem, 0)::float8     AS total_sistem,
            COALESCE(hari_hujan, false)           AS hari_hujan,
            libur_kuliah,
            status_data,
            false                                 AS status_tutup
     FROM rekap_harian
     ORDER BY tanggal DESC
     LIMIT $1`,
    [jumlahHari],
  );
  return r.rows.reverse();
}
