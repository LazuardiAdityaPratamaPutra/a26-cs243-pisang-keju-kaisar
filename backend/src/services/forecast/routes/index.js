import { Router } from 'express';
import validate from '../../../middlewares/validate.js';
import * as controller from '../controller/forecast-controller.js';
import {
  prediksiQuerySchema,
  skenarioBodySchema,
} from '../validator/schema.js';

const router = Router();

router.get(
  '/forecast',
  validate(prediksiQuerySchema, 'query'),
  controller.prediksiOmzet,
);

router.get('/forecast/default', controller.perkiraanDefault);

router.post(
  '/forecast/skenario',
  validate(skenarioBodySchema),
  controller.prediksiSkenario,
);

export default router;