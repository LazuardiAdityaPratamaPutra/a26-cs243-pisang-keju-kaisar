# Spesifikasi Dashboard Penjualan: Pisang Keju Kaisar

**Tim:** A26-CS243 | **Penyusun:** Weka Surajati Sudanta (DS) | **Untuk:** Lazuardi (endpoint dan query), Zayyan (halaman dashboard)
**Status:** Draf 1, perlu disepakati bertiga (lihat bagian 8)

> Dashboard adalah **halaman di dalam website utama** (React + Recharts atau Chart.js), datanya dari database lewat API back-end. Seluruh angka berasal dari **data contoh (sintetis)**, jadi tiap halaman wajib menampilkan label **"Data contoh"**.

---

## 1. Tujuan

Menampilkan ringkasan penjualan yang menjawab pertanyaan bisnis di Project Plan, dengan angka yang **sama dengan hitungan manual dari dataset** (indikator keberhasilan fitur ini).

## 2. Grafik yang diminta

| No | Grafik | Jenis | Endpoint | Pertanyaan yang dijawab | Prioritas |
|---|---|---|---|---|---|
| 1 | Kartu ringkasan (total omzet, porsi, transaksi, rata-rata omzet per hari) | Kartu angka | `/ringkasan` | Gambaran umum | Wajib |
| 2 | Tren omzet harian | Garis (plus rata-rata 7 hari) | `/tren-harian` | Bagaimana tren harian? | Wajib |
| 3 | Omzet mingguan | Batang | `/tren-mingguan` | Bagaimana tren mingguan? | Wajib |
| 4 | Menu terlaris | Batang horizontal (urut porsi atau omzet) | `/menu-terlaris` | Menu apa yang paling laku? | Wajib |
| 5 | Topping terpopuler | Batang horizontal | `/topping` | Topping apa yang paling sering dipilih? | Wajib |
| 6 | Jam ramai | Batang per jam | `/jam-ramai` | Jam berapa paling ramai? | Tambahan (dipotong lebih dulu bila waktu kurang) |
| 7 | Hujan vs tidak hujan | Dua kartu atau batang berpasangan | `/hujan` | Seberapa berbeda saat hujan? | Tambahan (dipotong lebih dulu bila waktu kurang) |

Tampilan: terbaca di layar HP, tiap grafik punya judul dan satuan (Rp, porsi), dan menampilkan pesan jelas bila data kosong atau gagal dimuat (tanda berhasil, gagal, atau sedang diproses, sesuai Main Quest Full-Stack).

## 3. Aturan perhitungan (harus sama di semua endpoint)

1. **Hanya transaksi berstatus `selesai`.** Transaksi batal tidak dihitung.
2. **Omzet** = jumlah x (harga_satuan + harga_topping), yaitu kolom `total`. **Porsi** = jumlah. **Transaksi** = jumlah baris.
3. **Rata-rata per hari hanya memakai hari berstatus `lengkap`.** Hari `tutup` (penjualan nol sebenarnya), `hilang` (tidak ada catatan, jangan dianggap nol), dan `sebagian` (tidak lengkap) tidak ikut rata-rata.
4. **Grafik tren menampilkan semua hari**, tetapi hari non-lengkap diberi penanda (titik atau warna lain) dan tidak dihitung sebagai penjualan biasa.
5. **Omzet mingguan hanya minggu penuh Senin sampai Minggu** (7 hari). Minggu yang memuat hari non-lengkap ditandai `bermasalah`.
6. **Jam ramai hanya memakai transaksi dengan jam terisi**, dibagi jumlah hari lengkap.
7. **Perbandingan hujan hanya di luar libur kuliah** dan hari lengkap, supaya efek libur tidak tercampur.
8. Filter rentang tanggal lewat parameter `dari` dan `sampai` (format `YYYY-MM-DD`); bila kosong, seluruh periode.

## 4. Format respons

Semua endpoint berawalan `/api/dashboard` dan memakai amplop yang sama:

```json
{
  "data": [],
  "label": "Data contoh",
  "periode": { "dari": "2025-11-01", "sampai": "2026-10-31" }
}
```

Data kosong: status 200 dengan `"data": []` dan `"pesan": "Belum ada data pada periode ini"`.
Parameter salah: status 400.

```json
{ "error": { "kode": "PARAMETER_TIDAK_VALID", "pesan": "Format tanggal harus YYYY-MM-DD" } }
```

## 5. Endpoint dan contoh respons

Contoh angka di bawah adalah angka acuan dari periode penuh (1 Nov 2025 sampai 31 Okt 2026).

### 5.1 `GET /ringkasan`
```json
{ "data": { "total_omzet": 435354000, "total_porsi": 27743, "total_transaksi": 17140,
            "rata_omzet_per_hari": 1236923, "rata_transaksi_per_hari": 48.7, "hari_lengkap": 351 },
  "label": "Data contoh" }
```

### 5.2 `GET /tren-harian`
```json
{ "data": [
    { "tanggal": "2025-11-01", "omzet": 657000, "porsi": 39, "transaksi": 24, "status_hari": "lengkap" },
    { "tanggal": "2026-03-20", "omzet": 0, "porsi": 0, "transaksi": 0, "status_hari": "tutup" }
  ], "label": "Data contoh" }
```
Rata-rata bergulir 7 hari boleh dihitung di front-end dari data ini (abaikan hari non-lengkap).

### 5.3 `GET /tren-mingguan`
```json
{ "data": [
    { "minggu": "2025-11-03", "omzet": 7670000, "porsi": 494, "bermasalah": false, "libur_kuliah": false }
  ], "label": "Data contoh" }
```

### 5.4 `GET /menu-terlaris?urut=porsi`
`urut` bernilai `porsi` (bawaan) atau `omzet`.
```json
{ "data": [
    { "menu": "Pisang Coklat Keju", "porsi": 4862, "omzet": 74806000, "persen_porsi": 17.5 },
    { "menu": "Pisang Keju", "porsi": 3921, "omzet": 60279000, "persen_porsi": 14.1 }
  ], "label": "Data contoh" }
```

### 5.5 `GET /topping`
```json
{ "data": { "persen_transaksi_bertopping": 35.1,
            "topping": [
              { "topping": "Keju", "transaksi": 1788, "persen": 29.7, "omzet_topping": 11616000 },
              { "topping": "Coklat", "transaksi": 1308, "persen": 21.7, "omzet_topping": 8544000 }
            ] },
  "label": "Data contoh" }
```

### 5.6 `GET /jam-ramai` (tambahan)
```json
{ "data": [ { "jam": 15, "transaksi_per_hari": 2.55 }, { "jam": 19, "transaksi_per_hari": 9.14 } ],
  "label": "Data contoh" }
```

### 5.7 `GET /hujan` (tambahan)
```json
{ "data": [
    { "hari_hujan": false, "hari": 195, "transaksi_per_hari": 59.2, "omzet_per_hari": 1497544 },
    { "hari_hujan": true,  "hari": 72,  "transaksi_per_hari": 41.7, "omzet_per_hari": 1069542 }
  ], "label": "Data contoh" }
```

## 6. Contoh query PostgreSQL

Mengikuti usulan skema (`transaksi`, `rekap_harian`, `menu`, `topping`). Parameter `$1` = `dari`, `$2` = `sampai`.

```sql
-- /ringkasan (total)
SELECT SUM(total) AS total_omzet, SUM(jumlah) AS total_porsi, COUNT(*) AS total_transaksi
FROM transaksi
WHERE status = 'selesai' AND tanggal BETWEEN $1 AND $2;

-- /ringkasan (rata-rata hanya hari lengkap)
SELECT AVG(omzet) AS rata_omzet, AVG(trx) AS rata_transaksi, COUNT(*) AS hari_lengkap
FROM (
  SELECT t.tanggal, SUM(t.total) AS omzet, COUNT(*) AS trx
  FROM transaksi t JOIN rekap_harian r ON r.tanggal = t.tanggal
  WHERE t.status = 'selesai' AND r.status_data = 'lengkap' AND t.tanggal BETWEEN $1 AND $2
  GROUP BY t.tanggal
) x;

-- /tren-harian (semua hari, termasuk tutup/hilang)
SELECT r.tanggal, COALESCE(SUM(t.total),0) AS omzet, COALESCE(SUM(t.jumlah),0) AS porsi,
       COUNT(t.id_transaksi) AS transaksi, r.status_data AS status_hari
FROM rekap_harian r
LEFT JOIN transaksi t ON t.tanggal = r.tanggal AND t.status = 'selesai'
WHERE r.tanggal BETWEEN $1 AND $2
GROUP BY r.tanggal, r.status_data ORDER BY r.tanggal;

-- /tren-mingguan (minggu penuh; date_trunc('week') mulai Senin)
SELECT date_trunc('week', r.tanggal)::date AS minggu, COALESCE(SUM(t.total),0) AS omzet,
       COALESCE(SUM(t.jumlah),0) AS porsi,
       bool_or(r.status_data <> 'lengkap') AS bermasalah, bool_or(r.libur_kuliah) AS libur_kuliah
FROM rekap_harian r
LEFT JOIN transaksi t ON t.tanggal = r.tanggal AND t.status = 'selesai'
WHERE r.tanggal BETWEEN $1 AND $2
GROUP BY 1 HAVING COUNT(DISTINCT r.tanggal) = 7 ORDER BY 1;

-- /menu-terlaris
SELECT m.nama AS menu, SUM(t.jumlah) AS porsi, SUM(t.total) AS omzet,
       ROUND(SUM(t.jumlah) * 100.0 / SUM(SUM(t.jumlah)) OVER (), 1) AS persen_porsi
FROM transaksi t JOIN menu m ON m.id = t.menu_id
WHERE t.status = 'selesai' AND t.tanggal BETWEEN $1 AND $2
GROUP BY m.nama ORDER BY porsi DESC;

-- /topping (hanya transaksi bertopping)
SELECT tp.nama AS topping, COUNT(*) AS transaksi, SUM(t.harga_topping * t.jumlah) AS omzet_topping,
       ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS persen
FROM transaksi t JOIN topping tp ON tp.id = t.topping_id
WHERE t.status = 'selesai' AND t.tanggal BETWEEN $1 AND $2
GROUP BY tp.nama ORDER BY transaksi DESC;

-- /jam-ramai (hari lengkap, jam terisi)
SELECT EXTRACT(HOUR FROM t.jam)::int AS jam,
       COUNT(*)::numeric / (SELECT COUNT(*) FROM rekap_harian WHERE status_data = 'lengkap' AND tanggal BETWEEN $1 AND $2) AS transaksi_per_hari
FROM transaksi t JOIN rekap_harian r ON r.tanggal = t.tanggal
WHERE t.status = 'selesai' AND r.status_data = 'lengkap' AND t.jam IS NOT NULL AND t.tanggal BETWEEN $1 AND $2
GROUP BY 1 ORDER BY 1;

-- /hujan (hari lengkap, di luar libur kuliah)
SELECT r.hari_hujan, COUNT(*) AS hari, AVG(x.trx) AS transaksi_per_hari, AVG(x.omzet) AS omzet_per_hari
FROM rekap_harian r
JOIN (SELECT tanggal, COUNT(*) AS trx, SUM(total) AS omzet
      FROM transaksi WHERE status = 'selesai' GROUP BY tanggal) x ON x.tanggal = r.tanggal
WHERE r.status_data = 'lengkap' AND NOT r.libur_kuliah AND r.tanggal BETWEEN $1 AND $2
GROUP BY r.hari_hujan;
```

## 7. Acuan angka dan cara verifikasi

Acuan di `data/analisis/agregat_*.csv` (hasil `03_analisis.ipynb`), periode penuh, data sintetis:

| Angka | Nilai acuan |
|---|---|
| Total omzet / porsi / transaksi | Rp435.354.000 / 27.743 / 17.140 |
| Rata-rata omzet per hari lengkap | Rp1.236.923 (351 hari) |
| Menu terlaris | Pisang Coklat Keju, 4.862 porsi |
| Topping terpopuler | Keju, 1.788 transaksi (29,7%) |
| Jam puncak | 19.00 (9,14 transaksi per hari) |
| Omzet hari hujan vs tidak hujan | Rp1.069.542 vs Rp1.497.544 |

Cara verifikasi (setelah dashboard tersambung):
1. Pastikan database berisi data sintetis penuh dan filter periode di dashboard diatur ke seluruh periode.
2. Bandingkan setiap angka di tabel di atas dengan tampilan dashboard.
3. Bila ada selisih, cocokkan query dengan aturan perhitungan di bagian 3 sebelum mengubah apa pun.
4. Catat hasil (angka dashboard, angka acuan, selisih, status) di spreadsheet uji bersama.

Catatan: saat demo, ±10 transaksi contoh dari website (`sumber = 'aplikasi'`) ikut terbaca dashboard. Untuk verifikasi, hitung hanya `sumber = 'sintetis'` atau lakukan verifikasi sebelum data demo dimasukkan.

## 8. Hal yang perlu disepakati bertiga

1. **Tabel `rekap_harian` harus berisi 365 hari** untuk data sintetis (termasuk hari tutup dan hilang) dengan kolom `status_data` dan **`libur_kuliah`** (tambahan dari usulan skema awal), karena tren dan perbandingan hujan memakainya.
2. **`hari_hujan` ada di `rekap_harian`**, bukan di tiap transaksi.
3. **Penamaan kolom dan tipe data** mengikuti skema yang disepakati; query di atas menyesuaikan.
4. **Siapa menjalankan impor data sintetis ke database** (usul: Weka menyiapkan berkas siap impor, Lazuardi yang mengimpor).
5. **Grafik prioritas**: grafik 1 sampai 5 wajib; 6 dan 7 dikerjakan bila waktu cukup.
6. **Perbaikan Main Quest Full-Stack**: tiap grafik perlu status sedang dimuat, gagal, dan kosong.

## 9. Pembagian tugas

| Pekerjaan | Penanggung jawab |
|---|---|
| Dokumen spesifikasi, acuan angka, verifikasi akhir | Weka (DS) |
| Endpoint dan query | Lazuardi (FS back-end) |
| Halaman dashboard dan grafik | Zayyan (FS front-end) |
| Impor data sintetis ke database | Disepakati (lihat poin 4) |
