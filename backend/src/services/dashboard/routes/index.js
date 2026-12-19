import { Router } from 'express';
import validate from '../../../middlewares/validate.js';
import * as controller from '../controller/dashboard-controller.js';
import {
  menuTerlarisQuerySchema,
  rentangQuerySchema,
} from '../validator/schema.js';

const router = Router();
const rentang = validate(rentangQuerySchema, 'query');

router.get('/dashboard/ringkasan', rentang, controller.ringkasan);
router.get('/dashboard/tren-harian', rentang, controller.trenHarian);
router.get('/dashboard/tren-mingguan', rentang, controller.trenMingguan);
router.get(
  '/dashboard/menu-terlaris',
  validate(menuTerlarisQuerySchema, 'query'),
  controller.menuTerlaris,
);
router.get('/dashboard/topping', rentang, controller.topping);
router.get('/dashboard/jam-ramai', rentang, controller.jamRamai);
router.get('/dashboard/hujan', rentang, controller.hujan);

export default router;
