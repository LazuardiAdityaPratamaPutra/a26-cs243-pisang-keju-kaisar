import { ClientError, ServerError } from '../exceptions/index.js';

export default function errorMiddleware(err, req, res, next) {
  if (err instanceof ClientError || err instanceof ServerError) {
    return res
      .status(err.statusCode)
      .json({ error: { kode: err.kode, pesan: err.message } });
  }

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
}
