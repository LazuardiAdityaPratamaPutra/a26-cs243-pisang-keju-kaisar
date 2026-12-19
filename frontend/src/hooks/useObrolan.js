import { useState } from 'react';
import { kirimPertanyaan } from '../chatApi';

let nomor = 0;
const buatPesan = (peran, teks) => ({ id: `p${++nomor}`, peran, teks });

const AWAL = {
  // peran: 'bot' | 'saya' | 'galat'
  pesan: [
    {
      id: 'sapa',
      peran: 'bot',
      teks: 'Halo! Saya bisa bantu jawab soal penjualan. Mau tanya apa?',
    },
  ],
  // riwayat format Gemini, dikembalikan oleh API dan dikirim lagi tiap pertanyaan
  riwayat: [],
  memuat: false,
  belumDibaca: false,
};

// Percakapan disimpan di App (bukan di halaman Chatbot) supaya tidak hilang
// saat pengguna pindah tab. halamanRef berisi nama halaman yang sedang dibuka.
export function useObrolan(halamanRef) {
  const [obrolan, setObrolan] = useState(AWAL);

  async function kirim(teksMentah) {
    const teks = teksMentah.trim();
    if (!teks || obrolan.memuat) return;
    const riwayat = obrolan.riwayat;

    setObrolan((o) => ({
      ...o,
      pesan: [...o.pesan, buatPesan('saya', teks)],
      memuat: true,
    }));

    try {
      const hasil = await kirimPertanyaan(teks, riwayat);
      setObrolan((o) => ({
        ...o,
        pesan: [
          ...o.pesan,
          buatPesan('bot', hasil.reply || 'Maaf, saya belum bisa menjawab itu.'),
        ],
        riwayat: Array.isArray(hasil.history) ? hasil.history : o.riwayat,
        memuat: false,
        belumDibaca: halamanRef.current !== 'chatbot',
      }));
    } catch (err) {
      setObrolan((o) => ({
        ...o,
        pesan: [...o.pesan, buatPesan('galat', err.message)],
        memuat: false,
      }));
    }
  }

  const tandaiDibaca = () =>
    setObrolan((o) => (o.belumDibaca ? { ...o, belumDibaca: false } : o));

  return { obrolan, kirim, tandaiDibaca };
}
