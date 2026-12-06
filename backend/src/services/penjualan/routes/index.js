import { Router } from 'express';
import validate from '../../../middlewares/validate.js';
import * as controller from '../controller/penjualan-controller.js';
import {
  pesananSchema,
  riwayatQuerySchema,
  ubahJumlahSchema,
} from '../validator/schema.js';

const router = Router();

function bungkusItem(req, res, next) {
  if (!Array.isArray(req.body?.items)) {
    req.body = { items: [req.body ?? {}] };
  }
  next();
}

router.get('/menu', controller.ambilMenu);
router.post(
  '/sales',
  bungkusItem,
  validate(pesananSchema),
  controller.simpanPenjualan,
);
router.get(
  '/sales',
  validate(riwayatQuerySchema, 'query'),
  controller.ambilRiwayat,
);
router.put('/sales/:id', validate(ubahJumlahSchema), controller.ubahJumlah);
router.delete('/sales/:id', controller.hapusCatatan);
router.post('/sales/:id/cancel', controller.batalkanCatatan);

export default router;
