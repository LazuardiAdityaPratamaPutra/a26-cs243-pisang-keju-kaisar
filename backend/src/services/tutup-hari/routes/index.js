import { Router } from 'express';
import validate from '../../../middlewares/validate.js';
import * as controller from '../controller/tutup-hari-controller.js';
import {
  previewQuerySchema,
  rekapParamsSchema,
  tutupHariSchema,
} from '../validator/schema.js';

const router = Router();

router.get(
  '/closing/preview',
  validate(previewQuerySchema, 'query'),
  controller.lihatTotal,
);
router.post('/closing', validate(tutupHariSchema), controller.tutupHari);
router.get(
  '/closing/:tanggal',
  validate(rekapParamsSchema, 'params'),
  controller.lihatRekap,
);

export default router;
