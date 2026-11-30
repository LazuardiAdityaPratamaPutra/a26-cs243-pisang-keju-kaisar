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
