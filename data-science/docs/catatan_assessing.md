# Catatan Assessing Data: Penjualan Pisang Keju Kaisar

**Tim:** A26-CS243 | **Penyusun:** Weka Surajati Sudanta (Data Science) | **Notebook:** `notebooks/01_assessing.ipynb`
**Berkas yang dinilai:** `transaksi_mentah.csv` (data sintetis, sengaja kotor)
**Status:** Tahap assessing selesai. Belum ada perubahan pada data (cleaning dikerjakan di `02_cleaning.ipynb`).

> Semua angka dihitung pada **data mentah 18.044 baris, termasuk duplikat**, kecuali dinyatakan lain. Data ini **sintetis** (bukan data penjualan aktual UMKM); harga menu dan topping dari foto panel menu gerai, sedangkan pola penjualan adalah asumsi tim.

---

## 1. Gambaran umum

| Aspek | Hasil |
|---|---|
| Ukuran | 18.044 baris, 11 kolom |
| Periode | 1 November 2025 sampai 31 Oktober 2026 (365 hari) |
| Cara baca data | Semua kolom dibaca sebagai teks (`dtype=str`) agar kekotoran tidak tersembunyi |
| ID transaksi unik | 17.604 (selisih 440 = baris duplikat); nomor ID tidak ada yang loncat |
| Status | selesai 17.587 baris, batal 457 baris |
| Hari dengan data | 355 dari 365 hari |
| Baris tanpa nilai kosong (selain topping) | 16.898 dari 18.044 |

---

## 2. Temuan per kolom dan per baris

| No | Kolom | Masalah | Jumlah baris | Dampak jika dibiarkan | Rencana penanganan |
|---|---|---|---|---|---|
| 1 | Seluruh baris | Duplikat persis (ID ganda sama dengan duplikat persis) | 440 | Penjualan terhitung dua kali | Buang dengan `drop_duplicates()` |
| 2 | `status` | Transaksi berstatus batal (457 baris, 451 ID unik; 6 di antaranya ada di baris duplikat) | 457 | Omzet dan jumlah porsi membengkak | Keluarkan dari penjualan; simpan terpisah untuk analisis pembatalan |
| 3 | `tanggal` | Format tidak seragam: `dd/mm/yyyy` (374) dan `d-m-yy` (352) selain format baku `YYYY-MM-DD` (17.318) | 726 | Agregasi harian dan mingguan salah; urutan waktu rusak | Parse sesuai pola, urutan hari-bulan-tahun, simpan sebagai `YYYY-MM-DD` |
| 4 | `jam` | Memakai titik, contoh `18.45` | 541 | Jam gagal dibaca sebagai waktu | Ganti titik jadi titik dua lalu parse |
| 5 | `jam` | Kosong | 361 | Analisis jam ramai kehilangan data | Tidak bisa dipulihkan; biarkan kosong (agregasi harian tetap aman) |
| 6 | `jam` | Di luar jam buka 15.00 sampai 21.59 (contoh 03:15, 06:10, 23:40) | 90 | Jam ramai menyimpang | Tandai tidak valid, perlakukan sebagai kosong |
| 7 | `menu` | Penulisan tidak seragam: 62 nilai berbeda, seharusnya 11. Jenisnya: huruf besar/kecil, spasi di depan/belakang, salah ketik (`Kju`, `Cokelat`, `Coco`) | 617 | Pengelompokan dan peringkat menu terpecah | Strip, samakan huruf, koreksi salah ketik, petakan ke 11 menu baku di `menu_harga.csv` |
| 8 | `topping` | Penulisan tidak seragam: 21 nilai berbeda (termasuk kosong), seharusnya 5 topping + kosong | 546 | Peringkat topping terpecah | Strip dan samakan huruf |
| 9 | `jumlah` | Kosong | 269 | Total porsi tidak bisa dihitung | Pulihkan dari `total / (harga_satuan + harga_topping)` bila total dan harga utuh |
| 10 | `jumlah` | Tidak masuk akal: -1 (43), 0 (66), 10 (57), 20 (55), 100 (50). Nilai benar hanya 1 sampai 5 | 271 | Omzet dan porsi sangat menyimpang | Pulihkan dengan rumus yang sama; bila tidak bisa, tandai tidak valid |
| 11 | `harga_satuan` | Kosong | 272 | Total tidak bisa diverifikasi | Pulihkan dari `menu_harga.csv` berdasarkan menu baku |
| 12 | `harga_satuan` | Berformat teks, contoh `Rp14.000` | 361 | Tidak bisa dijumlahkan | Hapus `Rp` dan titik, ubah ke integer |
| 13 | `total` | Berformat teks, contoh `Rp63.000` | 366 | Tidak bisa dijumlahkan | Hapus `Rp` dan titik, ubah ke integer |
| 14 | `total` | Tidak sesuai rumus `jumlah x (harga_satuan + harga_topping)`: 697 baris, terdiri dari 431 baris total salah murni (jumlah valid) dan sisanya terseret `jumlah` tidak masuk akal atau `harga_satuan` kosong | 697 | Omzet harian salah, selisih tidak bisa ditelusuri | Hitung ulang total setelah `jumlah` dan harga dipulihkan |
| 15 | `hari_hujan` | Penulisan tidak seragam: 15 nilai berbeda, seharusnya Ya/Tidak (`Y`, `1`, `TRUE`, `hujan`, `N`, `0`, `FALSE`, `tidak hujan`, dan variasi huruf) | 897 | Perbandingan hari hujan dan tidak hujan salah | Petakan semua ke `Ya` atau `Tidak` |
| 16 | `hari_hujan` | Kosong | 269 | Fitur hujan hilang pada baris itu | Isi dari baris lain pada tanggal yang sama (setiap tanggal punya nilai konsisten, lihat bagian 4) |

---

## 3. Temuan tingkat hari

| No | Temuan | Rincian | Dampak | Rencana penanganan |
|---|---|---|---|---|
| 17 | **10 hari tanpa satu pun baris** | 18 sampai 24 Maret 2026 (7 hari berurutan, pola libur panjang) serta 25 Nov 2025, 27 Mar 2026, dan 17 Apr 2026 (masing-masing berdiri sendiri) | Hari kosong bisa salah dianggap penjualan nol padahal berbeda sebabnya | Cocokkan dengan `kalender_asumsi.csv`. Hari tutup = penjualan nol sebenarnya. Hari buka tanpa catatan = **hilang**, jangan diisi nol, tandai |
| 18 | **4 hari tercatat sebagian**: tidak ada transaksi pada jam 18.00 ke atas | 17 Nov 2025, 28 Nov 2025, 16 Des 2025, 11 Feb 2026 | Total harian terlalu rendah, memengaruhi tren dan pelatihan model | Beri penanda `harian_tidak_lengkap`; pertimbangkan dikeluarkan dari pelatihan model |

---

## 4. Hal yang diperiksa dan ternyata baik

Pemeriksaan ini penting sebagai dasar pemulihan:

| Pemeriksaan | Hasil | Artinya |
|---|---|---|
| `harga_satuan` yang terisi vs `menu_harga.csv` | 0 baris berbeda | Harga yang terisi benar, aman dipakai untuk memulihkan harga kosong |
| `harga_topping` vs jenis topping | 0 baris berbeda | Harga topping konsisten dengan topping |
| `harga_topping` kosong | 0 baris | Kolom ini lengkap |
| Topping kosong tetapi `harga_topping` > 0 | 0 baris | Tidak ada kontradiksi |
| Nilai `hari_hujan` berbeda dalam satu tanggal (setelah dipetakan ke Ya/Tidak) | 0 tanggal | Isian kosong dapat dipulihkan dari baris lain di tanggal yang sama |
| Tanggal yang seluruh `hari_hujan`-nya kosong | 0 tanggal | Pemulihan di atas selalu mungkin |
| Menu setelah dinormalisasi | tepat 11 menu | Semua variasi bisa dipetakan |
| Topping setelah dinormalisasi | tepat 5 topping | Semua variasi bisa dipetakan |
| Tanggal yang gagal di-parse | 0 | Seluruh tanggal bisa dibaca |

---

## 5. Catatan penting (jangan dianggap data hilang)

- **`topping` kosong (11.710 baris) bukan missing value.** Artinya pembeli tidak menambah topping. Buktinya `harga_topping` tidak pernah kosong dan bernilai 0 pada baris tersebut. Jangan diimputasi.
- **Kolom `topping`** berarti topping tambahan berbayar. Topping bawaan menu (misalnya keju pada Pisang Keju) sudah termasuk harga menu.
- **Baris dengan `jumlah` dan `total` sama-sama rusak** tidak bisa dipulihkan secara pasti. Rencananya ditandai tidak valid, bukan ditebak.
- **Duplikat dan batal tidak saling lepas**: 6 baris batal ada di antara baris duplikat. Urutan cleaning: buang duplikat dahulu, baru keluarkan transaksi batal.

---

## 6. Rencana urutan cleaning

1. Buang duplikat persis.
2. Pisahkan transaksi batal (simpan terpisah).
3. Seragamkan teks `menu` dan `topping` (strip, huruf, koreksi salah ketik, petakan ke daftar baku).
4. Ubah angka berformat teks (`Rp...`) menjadi integer.
5. Parse `tanggal` dan `jam`; jam di luar 15.00 sampai 21.59 dijadikan kosong.
6. Petakan `hari_hujan` ke Ya/Tidak, lalu isi yang kosong dari tanggal yang sama.
7. Pulihkan `harga_satuan` dari menu, `jumlah` dari total, lalu hitung ulang `total`.
8. Tandai baris yang tidak bisa dipulihkan; tandai hari tidak lengkap dan hari hilang.
9. Bandingkan dengan `transaksi_bersih_referensi.csv` dan catat persentase pemulihan.

---

## 7. Keterbatasan

- Data bersifat sintetis. Pola yang ditemukan adalah pola yang ditanam oleh aturan generator, bukan perilaku pembeli asli.
- Kekotoran disimulasikan dari pencatatan manual; jenis dan proporsinya adalah asumsi tim.
- Perbandingan awal rata-rata transaksi per hari (hujan sekitar 38, tidak hujan sekitar 54) **hanya indikasi sebelum cleaning** dan bukan hasil analisis resmi. Analisis dilakukan pada data bersih.
