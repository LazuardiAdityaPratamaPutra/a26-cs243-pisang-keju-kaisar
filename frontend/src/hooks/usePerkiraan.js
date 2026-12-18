import { useEffect, useState } from 'react';
import { panggil } from '../api';

export function usePerkiraan() {
  const [percobaan, setPercobaan] = useState(0);
  const [hasil, setHasil] = useState(null);

  useEffect(() => {
    let dibatalkan = false;

    panggil('/api/forecast/default')
      .then((json) => {
        if (!dibatalkan) setHasil({ percobaan, data: json.data });
      })
      .catch((err) => {
        if (!dibatalkan) setHasil({ percobaan, galat: err.message });
      });

    return () => {
      dibatalkan = true;
    };
  }, [percobaan]);

  const ulangi = () => setPercobaan((n) => n + 1);

  if (!hasil || hasil.percobaan !== percobaan) {
    return { status: 'memuat', ulangi };
  }
  if (hasil.galat) return { status: 'gagal', pesan: hasil.galat, ulangi };
  return { status: 'siap', data: hasil.data, ulangi };
}
