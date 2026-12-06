import { pool } from '../../../db.js';

// Catatan teknis (node-pg):
// - kolom DATE harus diubah dengan to_char, kalau tidak JS menggeser tanggalnya
// - SUM/COUNT menghasilkan bigint, AVG menghasilkan numeric: keduanya dibaca
//   sebagai string, jadi selalu di-cast ke ::int atau ::float8

// Rentang seluruh data (dipakai bila dari/sampai tidak diisi)
export async function ambilRentangData() {
  const r = await pool.query(
    `SELECT
       to_char(LEAST(
         (SELECT MIN(tanggal) FROM rekap_harian),
         (SELECT MIN(tanggal) FROM transaksi)), 'YYYY-MM-DD') AS dari,
       to_char(GREATEST(
         (SELECT MAX(tanggal) FROM rekap_harian),
         (SELECT MAX(tanggal) FROM transaksi)), 'YYYY-MM-DD') AS sampai`,
  );
  return r.rows[0];
}

export async function ambilRingkasan(dari, sampai) {
  const total = await pool.query(
    `SELECT COALESCE(SUM(total), 0)::float8   AS total_omzet,
            COALESCE(SUM(jumlah), 0)::float8  AS total_porsi,
            COUNT(*)::int                     AS total_transaksi
     FROM transaksi
     WHERE status = 'selesai' AND tanggal BETWEEN $1 AND $2`,
    [dari, sampai],
  );
  const rata = await pool.query(
    `SELECT COALESCE(ROUND(AVG(omzet)), 0)::float8   AS rata_omzet_per_hari,
            COALESCE(ROUND(AVG(trx), 1), 0)::float8  AS rata_transaksi_per_hari,
            COUNT(*)::int                            AS hari_lengkap
     FROM (
       SELECT t.tanggal, SUM(t.total) AS omzet, COUNT(*) AS trx
       FROM transaksi t
       JOIN rekap_harian r ON r.tanggal = t.tanggal
       WHERE t.status = 'selesai' AND r.status_data = 'lengkap'
         AND t.tanggal BETWEEN $1 AND $2
       GROUP BY t.tanggal
     ) x`,
    [dari, sampai],
  );
  return { ...total.rows[0], ...rata.rows[0] };
}

export async function ambilTrenHarian(dari, sampai) {
  const r = await pool.query(
    `SELECT to_char(r.tanggal, 'YYYY-MM-DD')      AS tanggal,
            COALESCE(SUM(t.total), 0)::float8     AS omzet,
            COALESCE(SUM(t.jumlah), 0)::int       AS porsi,
            COUNT(t.id_transaksi)::int            AS transaksi,
            r.status_data                         AS status_hari
     FROM rekap_harian r
     LEFT JOIN transaksi t
            ON t.tanggal = r.tanggal AND t.status = 'selesai'
     WHERE r.tanggal BETWEEN $1 AND $2
     GROUP BY r.tanggal, r.status_data
     ORDER BY r.tanggal`,
    [dari, sampai],
  );
  return r.rows;
}

export async function ambilTrenMingguan(dari, sampai) {
  const r = await pool.query(
    `SELECT to_char(date_trunc('week', r.tanggal), 'YYYY-MM-DD') AS minggu,
            COALESCE(SUM(t.total), 0)::float8                    AS omzet,
            COALESCE(SUM(t.jumlah), 0)::int                      AS porsi,
            bool_or(r.status_data <> 'lengkap')                  AS bermasalah,
            bool_or(r.libur_kuliah)                              AS libur_kuliah
     FROM rekap_harian r
     LEFT JOIN transaksi t
            ON t.tanggal = r.tanggal AND t.status = 'selesai'
     WHERE r.tanggal BETWEEN $1 AND $2
     GROUP BY date_trunc('week', r.tanggal)
     HAVING COUNT(DISTINCT r.tanggal) = 7
     ORDER BY 1`,
    [dari, sampai],
  );
  return r.rows;
}

export async function ambilMenuTerlaris(dari, sampai, urut) {
  const r = await pool.query(
    `SELECT m.nama                          AS menu,
            SUM(t.jumlah)::int              AS porsi,
            SUM(t.total)::float8            AS omzet,
            ROUND(SUM(t.jumlah) * 100.0 / SUM(SUM(t.jumlah)) OVER (), 1)::float8
                                            AS persen_porsi
     FROM transaksi t
     JOIN menu m ON m.id = t.menu_id
     WHERE t.status = 'selesai' AND t.tanggal BETWEEN $1 AND $2
     GROUP BY m.nama
     ORDER BY ${urut === 'omzet' ? 'omzet' : 'porsi'} DESC, m.nama`,
    [dari, sampai],
  );
  return r.rows;
}

export async function ambilTopping(dari, sampai) {
  const semua = await pool.query(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE topping_id IS NOT NULL)::int AS bertopping
     FROM transaksi
     WHERE status = 'selesai' AND tanggal BETWEEN $1 AND $2`,
    [dari, sampai],
  );
  const rinci = await pool.query(
    `SELECT tp.nama                                   AS topping,
            COUNT(*)::int                             AS transaksi,
            ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1)::float8 AS persen,
            SUM(t.harga_topping * t.jumlah)::float8   AS omzet_topping
     FROM transaksi t
     JOIN topping tp ON tp.id = t.topping_id
     WHERE t.status = 'selesai' AND t.tanggal BETWEEN $1 AND $2
     GROUP BY tp.nama
     ORDER BY transaksi DESC, tp.nama`,
    [dari, sampai],
  );
  const { total, bertopping } = semua.rows[0];
  return {
    persen_transaksi_bertopping:
      total === 0 ? 0 : Math.round((bertopping * 1000) / total) / 10,
    topping: rinci.rows,
  };
}

export async function ambilJamRamai(dari, sampai) {
  const r = await pool.query(
    `SELECT EXTRACT(HOUR FROM t.jam)::int AS jam,
            ROUND(COUNT(*)::numeric / NULLIF((
              SELECT COUNT(*) FROM rekap_harian
              WHERE status_data = 'lengkap' AND tanggal BETWEEN $1 AND $2
            ), 0), 2)::float8 AS transaksi_per_hari
     FROM transaksi t
     JOIN rekap_harian r ON r.tanggal = t.tanggal
     WHERE t.status = 'selesai' AND r.status_data = 'lengkap'
       AND t.jam IS NOT NULL AND t.tanggal BETWEEN $1 AND $2
     GROUP BY 1
     ORDER BY 1`,
    [dari, sampai],
  );
  return r.rows;
}

export async function ambilHujan(dari, sampai) {
  const r = await pool.query(
    `SELECT r.hari_hujan,
            COUNT(*)::int                       AS hari,
            ROUND(AVG(x.trx), 1)::float8        AS transaksi_per_hari,
            ROUND(AVG(x.omzet))::float8         AS omzet_per_hari
     FROM rekap_harian r
     JOIN (SELECT tanggal, COUNT(*) AS trx, SUM(total) AS omzet
           FROM transaksi WHERE status = 'selesai' GROUP BY tanggal) x
       ON x.tanggal = r.tanggal
     WHERE r.status_data = 'lengkap' AND NOT r.libur_kuliah
       AND r.hari_hujan IS NOT NULL
       AND r.tanggal BETWEEN $1 AND $2
     GROUP BY r.hari_hujan
     ORDER BY r.hari_hujan`,
    [dari, sampai],
  );
  return r.rows;
}
