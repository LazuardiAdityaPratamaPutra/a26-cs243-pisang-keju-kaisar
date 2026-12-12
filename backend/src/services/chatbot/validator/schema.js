import Joi from 'joi';
import { InvariantError } from '../../../exceptions/index.js';

export const MAKS_PROMPT = 500;
export const MAKS_RIWAYAT = 20; // 10 tanya-jawab terakhir

// Riwayat hanya boleh berisi teks tanya-jawab (satu bagian teks per giliran)
const giliran = Joi.object({
  role: Joi.string().valid('user', 'model').required(),
  parts: Joi.array()
    .items(Joi.object({ text: Joi.string().max(4000).required() }))
    .length(1)
    .required(),
});

export const obrolanSchema = Joi.object({
  prompt: Joi.string()
    .trim()
    .min(1)
    .max(MAKS_PROMPT)
    .required()
    .error(
      (galat) =>
        new InvariantError(
          galat[0]?.code === 'string.max'
            ? `Pertanyaan maksimal ${MAKS_PROMPT} karakter.`
            : 'Tulis pertanyaan terlebih dahulu.',
        ),
    ),
  history: Joi.array()
    .items(giliran)
    .max(MAKS_RIWAYAT)
    .default([])
    .error(() => new InvariantError('Riwayat percakapan tidak valid.')),
});
