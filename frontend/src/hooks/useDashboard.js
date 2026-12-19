import { useEffect, useState } from 'react';
import { ambilDashboard } from '../dashboardApi';

// Mengambil satu endpoint dashboard dan mengembalikan salah satu status:
// 'memuat' | 'gagal' | 'kosong' | 'siap'
export function useDashboard(endpoint, { dari = '', sampai = '', urut = '' }) {
  const [percobaan, setPercobaan] = useState(0);
  const [hasil, setHasil] = useState(null);

  // Setiap kombinasi filter punya kunci sendiri. Selama hasil yang tersimpan
  // belum cocok dengan kunci terbaru, statusnya otomatis 'memuat'.
  const kunci = [endpoint, dari, sampai, urut, percobaan].join('|');

  useEffect(() => {
    let dibatalkan = false;

    ambilDashboard(endpoint, { dari, sampai, urut })
      .then((json) => {
        if (!dibatalkan) setHasil({ kunci, json });
      })
      .catch((err) => {
        if (!dibatalkan) setHasil({ kunci, galat: err.message });
      });

    return () => {
      dibatalkan = true;
    };
  }, [kunci, endpoint, dari, sampai, urut]);

  const ulangi = () => setPercobaan((n) => n + 1);

  if (!hasil || hasil.kunci !== kunci) return { status: 'memuat', ulangi };
  if (hasil.galat) return { status: 'gagal', pesan: hasil.galat, ulangi };

  const { json } = hasil;
  const kosong = Array.isArray(json.data) && json.data.length === 0;
  if (kosong) {
    return {
      status: 'kosong',
      pesan: json.pesan || 'Belum ada data pada periode ini',
      json,
      ulangi,
    };
  }
  return { status: 'siap', data: json.data, json, ulangi };
}
