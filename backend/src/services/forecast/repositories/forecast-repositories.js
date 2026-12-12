import { pool } from '../../../db.js';

// Riwayat rekap harian terbaru (urut dari yang lama ke baru) sebagai bahan
// model. Bentuknya mengikuti yang diminta ml_services (POST /predict).
// Catatan: kolom status_tutup di database berisi 'Sesuai'/'Selisih' (hasil
// hitung kas), bukan penanda toko tutup. Hari tutup ditandai status_data='tutup',
// jadi di sini status_tutup selalu false.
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
