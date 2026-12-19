import { Router } from 'express';
import validate from '../../../middlewares/validate.js';
import * as controller from '../controller/chatbot-controller.js';
import { obrolanSchema } from '../validator/schema.js';

const router = Router();

router.post('/chat', validate(obrolanSchema), controller.obrolan);

export default router;
