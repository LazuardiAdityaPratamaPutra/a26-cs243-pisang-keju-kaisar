import Joi from 'joi';
import { InvariantError } from '../../../exceptions/index.js';

export const UANG_MAKSIMAL = 100_000_000;

const PESAN_TANGGAL =
  'Tanggal tidak valid. Gunakan format TTTT-BB-HH, contoh 2026-11-22.';

function tanggalNyata(nilai, helpers) {
  const d = new Date(`${nilai}T00:00:00Z`);
  const bentukBenar = /^\d{4}-\d{2}-\d{2}$/.test(nilai);
  if (
    !bentukBenar ||
    Number.isNaN(d.getTime()) ||
    d.toISOString().slice(0, 10) !== nilai
  ) {
    return helpers.error('any.invalid');
  }
  return nilai;
}

const salahTanggal = () =>
  new InvariantError(PESAN_TANGGAL, 'TANGGAL_TIDAK_VALID');

const tanggal = Joi.string().custom(tanggalNyata).error(salahTanggal);

export const previewQuerySchema = Joi.object({
  tanggal: Joi.string().allow('').custom(tanggalNyata).error(salahTanggal),
});

export const rekapParamsSchema = Joi.object({
  tanggal: tanggal.required(),
});

export const tutupHariSchema = Joi.object({
  tanggal: tanggal.required(),
  uang_hitungan: Joi.number()
    .integer()
    .min(0)
    .max(UANG_MAKSIMAL)
    .required()
    .error(
      (galat) =>
        new InvariantError(
          galat[0]?.code === 'number.max'
            ? 'Uang hasil hitungan terlalu besar. Maksimal Rp100.000.000.'
            : 'Isi uang hasil hitungan dengan angka.',
        ),
    ),
  hari_hujan: Joi.boolean()
    .strict()
    .messages({ '*': 'Penanda hari hujan harus true atau false.' }),
  libur_kuliah: Joi.boolean()
    .strict()
    .messages({ '*': 'Penanda libur kuliah harus true atau false.' }),
});
