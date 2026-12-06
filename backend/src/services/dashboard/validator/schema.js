import Joi from 'joi';
import { InvariantError } from '../../../exceptions/index.js';

// Format YYYY-MM-DD dan benar-benar ada di kalender (2026-02-30 ditolak)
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
  new InvariantError(
    'Format tanggal harus YYYY-MM-DD',
    'PARAMETER_TIDAK_VALID',
  );

const tanggal = Joi.string().allow('').custom(tanggalNyata).error(salahTanggal);

export const rentangQuerySchema = Joi.object({
  dari: tanggal,
  sampai: tanggal,
});

export const menuTerlarisQuerySchema = rentangQuerySchema.keys({
  urut: Joi.string()
    .valid('porsi', 'omzet')
    .default('porsi')
    .error(
      () =>
        new InvariantError(
          'Parameter urut harus porsi atau omzet',
          'PARAMETER_TIDAK_VALID',
        ),
    ),
});
