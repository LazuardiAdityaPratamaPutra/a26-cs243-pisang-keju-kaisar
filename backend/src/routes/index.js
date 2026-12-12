import { Router } from 'express';
import penjualan from '../services/penjualan/routes/index.js';
import tutupHari from '../services/tutup-hari/routes/index.js';
import dashboard from '../services/dashboard/routes/index.js';
import chatbot from '../services/chatbot/routes/index.js';
import forecast from '../services/forecast/routes/index.js';

const router = Router();

router.use(penjualan);
router.use(tutupHari);
router.use(dashboard);
router.use(forecast);
router.use(chatbot);

export default router;
