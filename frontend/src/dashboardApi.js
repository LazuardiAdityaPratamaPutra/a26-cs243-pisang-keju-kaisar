import { panggil } from './api';

// endpoint: 'ringkasan', 'tren-harian', dst. params: { dari, sampai, urut }
// Parameter yang kosong tidak dikirim, sehingga backend memakai seluruh periode.
export function ambilDashboard(endpoint, params = {}) {
  const q = new URLSearchParams();
  for (const [kunci, nilai] of Object.entries(params)) {
    if (nilai) q.set(kunci, nilai);
  }
  const teks = q.toString();
  return panggil(`/api/dashboard/${endpoint}${teks ? `?${teks}` : ''}`);
}
