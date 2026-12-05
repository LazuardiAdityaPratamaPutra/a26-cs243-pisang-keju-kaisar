import { pool } from '../db.js';

// Tanggal hari ini menurut WIB, dalam bentuk YYYY-MM-DD (dihitung oleh database)
export async function hariIniWIB() {
  const r = await pool.query(
    `SELECT to_char((now() AT TIME ZONE 'Asia/Jakarta')::date, 'YYYY-MM-DD') AS t`,
  );
  return r.rows[0].t;
}
