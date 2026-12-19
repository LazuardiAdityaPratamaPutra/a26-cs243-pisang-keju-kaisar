import { panggil } from './api';

// POST /api/chat (chatbot Gemini di backend)
//   kirim : { prompt, history }
//   terima: { reply, history }  -> history disimpan lalu dikirim lagi di pertanyaan berikutnya
export function kirimPertanyaan(prompt, history = []) {
  return panggil('/api/chat', {
    method: 'POST',
    body: { prompt, history },
  });
}
