import { pool } from '../../../db.js';

// Rekap harian + selisih kas pada rentang tanggal (dipakai tool chatbot).
// Dibatasi 100 baris supaya jawaban tidak terlalu panjang untuk model.
export async function ambilRekapHarian(dari, sampai, hanyaSelisih) {
  const r = await pool.query(
    `SELECT to_char(tanggal, 'YYYY-MM-DD') AS tanggal,
            total_sistem,
            uang_hitungan,
            selisih,
            status_tutup,
            hari_hujan,
            status_data,
            libur_kuliah
     FROM rekap_harian
     WHERE tanggal BETWEEN $1 AND $2
       AND ($3::boolean = false OR COALESCE(selisih, 0) <> 0)
     ORDER BY tanggal
     LIMIT 100`,
    [dari, sampai, hanyaSelisih],
  );
  return r.rows;
}
