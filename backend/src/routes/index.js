import { Router } from 'express';
import penjualan from '../services/penjualan/routes/index.js';
import tutupHari from '../services/tutup-hari/routes/index.js';

const router = Router();

router.use(penjualan);
router.use(tutupHari);

export default router;
