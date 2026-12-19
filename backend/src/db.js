import 'dotenv/config';
import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  connectionTimeoutMillis: 15000,
});

pool.on('error', (err) => {
  console.error('Koneksi database terputus:', err.message);
});
