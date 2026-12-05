import Joi from 'joi';
import { InvariantError } from '../../../exceptions/index.js';

export const MAKS_BARIS = 30;

const PESAN_MENU = 'Pilih menu terlebih dahulu.';
const PESAN_JUMLAH = 'Jumlah harus angka bulat antara 1 dan 99.';

const jumlah = Joi.number()
  .integer()
  .min(1)
  .max(99)
  .required()
  .messages({ '*': PESAN_JUMLAH });

const item = Joi.object({
  menu_id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({ '*': PESAN_MENU }),
  topping_id: Joi.number()
    .integer()
    .positive()
    .empty('')
    .allow(null)
    .default(null)
    .messages({ '*': 'Topping tidak valid.' }),
  jumlah,
});

export const pesananSchema = Joi.object({
  items: Joi.array()
    .items(item)
    .min(1)
    .max(MAKS_BARIS)
    .required()
    .messages({
      'array.max': `Satu pesanan maksimal ${MAKS_BARIS} baris.`,
      '*': PESAN_MENU,
    }),
});

export const ubahJumlahSchema = Joi.object({ jumlah });

export const riwayatQuerySchema = Joi.object({
  tanggal: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .error(
      () =>
        new InvariantError(
          'Format tanggal harus YYYY-MM-DD.',
          'PARAMETER_TIDAK_VALID',
        ),
    ),
});
