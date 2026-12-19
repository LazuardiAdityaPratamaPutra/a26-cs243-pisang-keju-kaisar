import express from 'express';
import cors from 'cors';
import { pool } from '../db.js';
import routes from '../routes/index.js';
import errorMiddleware from '../middlewares/error.js';

export function createServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/ping', (req, res) => res.json({ ok: true }));

  app.get('/api/health', async (req, res) => {
    const { rows } = await pool.query(
      'SELECT COUNT(*)::int AS transaksi FROM transaksi',
    );
    res.json(rows[0]);
  });

  app.use('/api', routes);

  app.use(errorMiddleware);

  return app;
}
