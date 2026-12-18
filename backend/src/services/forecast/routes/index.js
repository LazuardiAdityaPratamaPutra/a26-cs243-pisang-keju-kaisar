import { Router } from 'express';
import validate from '../../../middlewares/validate.js';
import * as controller from '../controller/forecast-controller.js';
import { prediksiQuerySchema } from '../validator/schema.js';

const router = Router();

router.get(
  '/forecast',
  validate(prediksiQuerySchema, 'query'),
  controller.prediksiOmzet,
);

router.get('/forecast/default', controller.perkiraanDefault);

export default router;