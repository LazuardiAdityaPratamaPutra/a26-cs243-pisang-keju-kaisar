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
