import { pool } from '../db.js';

// Tanggal hari ini menurut WIB, dalam bentuk YYYY-MM-DD (dihitung oleh database)
export async function hariIniWIB() {
  const r = await pool.query(
    `SELECT to_char((now() AT TIME ZONE 'Asia/Jakarta')::date, 'YYYY-MM-DD') AS t`,
  );
  return r.rows[0].t;
}

// Geser tanggal YYYY-MM-DD sebanyak n hari tanpa terpengaruh zona waktu
export function geserHari(iso, n) {
  const [tahun, bulan, hari] = iso.split('-').map(Number);
  const d = new Date(Date.UTC(tahun, bulan - 1, hari + n));
  return d.toISOString().slice(0, 10);
}
