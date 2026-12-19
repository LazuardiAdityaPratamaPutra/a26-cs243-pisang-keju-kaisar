import { useRef, useState } from 'react';
import { panggil } from '../api';

// Menghitung ulang perkiraan 7 hari dengan kondisi yang diatur pemilik
// (hujan, libur kuliah, gerai tutup). Hasilnya berbentuk sama dengan
// /api/forecast/default sehingga bisa memakai tampilan yang sama.
export function useSkenario() {
  const [state, setState] = useState({ status: 'diam' });
  const urutan = useRef(0);

  async function hitung(kondisi) {
    const saya = ++urutan.current;
    setState({ status: 'memuat' });
    try {
      const json = await panggil('/api/forecast/skenario', {
        method: 'POST',
        body: { hari: 7, kondisi },
      });
      if (saya !== urutan.current) return;
      if (!json.data) {
        setState({
          status: 'gagal',
          pesan: json.pesan || 'Perkiraan belum bisa dihitung.',
        });
        return;
      }
      setState({ status: 'siap', data: json.data });
    } catch (err) {
      if (saya === urutan.current) {
        setState({ status: 'gagal', pesan: err.message });
      }
    }
  }

  function reset() {
    urutan.current += 1;
    setState({ status: 'diam' });
  }

  return { ...state, hitung, reset };
}
