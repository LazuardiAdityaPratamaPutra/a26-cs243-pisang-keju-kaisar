import express from 'express';
import cors from 'cors';
import { pool } from './db.js';
import penjualan from './routes/penjualan.js';
import tutupHari from './routes/tutup-hari.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', penjualan);
app.use('/api', tutupHari);

app.get('/api/ping', (req, res) => res.json({ ok: true }));

app.get('/api/health', async (req, res) => {
  const { rows } = await pool.query(
    'SELECT COUNT(*)::int AS transaksi FROM transaksi',
  );
  res.json(rows[0]);
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: {
        kode: 'JSON_TIDAK_VALID',
        pesan: 'Format data yang dikirim tidak valid.',
      },
    });
  }
  console.error(err);
  res.status(500).json({
    error: { kode: 'SERVER_ERROR', pesan: 'Terjadi kesalahan di server.' },
  });
});

app.listen(process.env.PORT, () =>
  console.log('Server jalan di port', process.env.PORT),
);
