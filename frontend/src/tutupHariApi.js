import { panggil } from './api';

export async function ambilPreview() {
  const hasil = await panggil('/api/closing/preview');
  return hasil.data;
}

export function ambilRekap(tanggal) {
  return panggil(`/api/closing/${tanggal}`);
}

export function kirimRekap({
  tanggal,
  uang_hitungan,
  hari_hujan,
  libur_kuliah,
}) {
  return panggil('/api/closing', {
    method: 'POST',
    body: { tanggal, uang_hitungan, hari_hujan, libur_kuliah },
  });
}
