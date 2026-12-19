import Joi from 'joi';
import { InvariantError } from '../../../exceptions/index.js';
import { MAKS_HARI } from '../forecast-service.js';

export const prediksiQuerySchema = Joi.object({
  hari: Joi.number()
    .integer()
    .min(1)
    .max(MAKS_HARI)
    .default(7)
    .error(
      () =>
        new InvariantError(
          `Parameter hari harus angka bulat 1 sampai ${MAKS_HARI}.`,
          'PARAMETER_TIDAK_VALID',
        ),
    ),
});

const PESAN_KONDISI =
  'Kondisi perkiraan tidak valid. Isi hari_ke dengan angka dan penanda dengan true atau false.';

const penanda = () =>
  Joi.boolean().strict().messages({ '*': PESAN_KONDISI });

export const skenarioBodySchema = Joi.object({
  hari: Joi.number()
    .integer()
    .min(1)
    .max(MAKS_HARI)
    .default(7)
    .error(
      () =>
        new InvariantError(
          `Parameter hari harus angka bulat 1 sampai ${MAKS_HARI}.`,
          'PARAMETER_TIDAK_VALID',
        ),
    ),
  kondisi: Joi.array()
    .items(
      Joi.object({
        hari_ke: Joi.number()
          .integer()
          .min(1)
          .max(MAKS_HARI)
          .required()
          .strict()
          .messages({ '*': PESAN_KONDISI }),
        hari_hujan: penanda(),
        libur_kuliah: penanda(),
        tutup: penanda(),
      }).messages({ '*': PESAN_KONDISI }),
    )
    .max(MAKS_HARI)
    .default([])
    .messages({ '*': PESAN_KONDISI }),
});
