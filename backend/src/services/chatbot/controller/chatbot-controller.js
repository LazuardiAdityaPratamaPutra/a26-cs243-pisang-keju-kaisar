import tangani from '../../../utils/tangani.js';
import { jalankanObrolan } from '../gemini-service.js';

export const obrolan = tangani(
  'Gagal memproses pertanyaan. Coba lagi.',
  async (req, res) => {
    const { prompt, history } = req.valid.body;
    res.json(await jalankanObrolan(prompt, history));
  },
);
