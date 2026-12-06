const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

// "2026-11-28" -> "Sabtu, 28 November 2026" (tanpa zona waktu, jadi tidak bergeser sehari)
export function tanggalPanjang(iso) {
  if (typeof iso !== 'string') return '';
  const [tahun, bulan, hari] = iso.split('-').map(Number);
  if (!tahun || !bulan || !hari) return iso;
  const d = new Date(Date.UTC(tahun, bulan - 1, hari));
  return `${HARI[d.getUTCDay()]}, ${hari} ${BULAN[bulan - 1]} ${tahun}`;
}

// 5000 -> "5rb", supaya chip topping muat dua per baris di HP kecil
export function ribuan(n) {
  const angka = Number(n);
  return angka % 1000 === 0
    ? `${angka / 1000}rb`
    : `Rp${angka.toLocaleString('id-ID')}`;
}

// 1236923 -> "Rp1,2jt", 435354000 -> "Rp435,4jt", 7500 -> "Rp8rb" (untuk sumbu grafik)
export function rupiahSingkat(n) {
  const angka = Number(n);
  if (Math.abs(angka) >= 1_000_000) {
    return `Rp${(angka / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })}jt`;
  }
  if (Math.abs(angka) >= 1_000) {
    return `Rp${Math.round(angka / 1_000).toLocaleString('id-ID')}rb`;
  }
  return `Rp${angka}`;
}

// 27743 -> "27.743", 48.7 -> "48,7"
export const angka = (n, desimal = 1) =>
  Number(n).toLocaleString('id-ID', { maximumFractionDigits: desimal });

// 29.7 -> "29,7%"
export const persen = (n) => `${angka(n)}%`;

// "2026-03-20" -> "20 Mar"
export function tanggalPendek(iso) {
  if (typeof iso !== 'string') return '';
  const [tahun, bulan, hari] = iso.split('-').map(Number);
  if (!tahun || !bulan || !hari) return iso;
  return `${hari} ${BULAN[bulan - 1].slice(0, 3)}`;
}

// "2026-03-20" -> "20 Mar 2026"
export function tanggalSingkat(iso) {
  if (typeof iso !== 'string') return '';
  return `${tanggalPendek(iso)} ${iso.slice(0, 4)}`;
}

// Geser tanggal YYYY-MM-DD sebanyak n hari tanpa terpengaruh zona waktu
export function geserHari(iso, n) {
  const [tahun, bulan, hari] = iso.split('-').map(Number);
  const d = new Date(Date.UTC(tahun, bulan - 1, hari + n));
  return d.toISOString().slice(0, 10);
}
