# Log Cleaning Data: Penjualan Pisang Keju Kaisar

**Tim:** A26-CS243 | **Penyusun:** Weka Surajati Sudanta (Data Science) | **Notebook:** `notebooks/02_cleaning.ipynb`
**Input:** `data/raw/transaksi_mentah.csv` (18.044 baris) | **Dasar keputusan:** `docs/catatan_assessing.md`
**Output utama:** `data/clean/transaksi_bersih.csv` (17.140 baris)

> Data ini **sintetis** dan bukan data penjualan aktual UMKM. Berkas referensi (`transaksi_bersih_referensi.csv`) tidak dipakai sebagai input cleaning; hanya dipakai di Langkah 12 untuk memeriksa hasil.

---

## 1. Ringkasan alur baris

| Tahap | Jumlah baris | Keterangan |
|---|---|---|
| Data mentah | 18.044 | |
| Setelah buang duplikat | 17.604 | 440 duplikat persis dibuang |
| Setelah keluarkan batal | 17.153 | 451 transaksi batal dipisah |
| Setelah pisahkan baris tidak valid | **17.140** | 13 baris tidak bisa dipulihkan dipisah |

---

## 2. Keputusan per langkah

Urutan langkah disengaja: duplikat dibuang lebih dulu supaya langkah lain tidak bekerja pada baris ganda, dan transaksi batal dipisah sebelum pemulihan nilai.

| Langkah | Masalah | Jumlah | Keputusan | Alasan |
|---|---|---|---|---|
| 1 | Duplikat persis | 440 | **Dibuang** | Baris yang seluruh kolomnya sama adalah input ganda, bukan penjualan baru |
| 2 | Transaksi batal | 451 | **Dipisah** ke `transaksi_batal.csv` | Bukan penjualan, tetapi tetap berguna untuk analisis pembatalan sehingga tidak dihapus |
| 3a | Penulisan menu tidak seragam | 602 | **Diseragamkan** ke 11 menu baku | Strip spasi, huruf kecil, koreksi salah ketik (`kju`, `cokelat`, `coco`), lalu dipetakan ke `menu_harga.csv`. Hasil: 11 menu, 0 tidak terpetakan |
| 3b | Penulisan topping tidak seragam | 511 | **Diseragamkan** ke 5 topping baku | Cara sama seperti menu. Topping kosong **dibiarkan** karena artinya tanpa topping |
| 4 | Angka berformat teks (`Rp14.000`) | 684 | **Diubah ke angka** | Hapus `Rp` dan titik; tanda minus dipertahankan agar jumlah `-1` tetap terdeteksi |
| 5a | Tanggal format beragam | 696 | **Diseragamkan** ke `YYYY-MM-DD` | Tiga format yang ditemukan sama-sama berurutan hari-bulan-tahun, jadi tidak ambigu |
| 5b | Jam memakai titik | 516 | **Diperbaiki** | Titik diganti titik dua |
| 5c | Jam di luar 15.00 sampai 21.59 | 86 | **Dikosongkan** | Di luar jam buka gerai, jadi tidak valid; tidak ditebak |
| 5d | Jam kosong | 433 | **Dibiarkan kosong** | Tidak bisa dipulihkan dan tidak memengaruhi agregasi harian. Terdiri dari 347 kosong asli dan 86 hasil langkah 5c |
| 6a | Penulisan `hari_hujan` beragam | 857 | **Dipetakan** ke Ya/Tidak | 10 variasi tulisan (`Y`, `1`, `TRUE`, `hujan`, `N`, `0`, `FALSE`, `tidak hujan`, dan variasi huruf) |
| 6b | `hari_hujan` kosong | 259 | **Dipulihkan** dari baris lain di tanggal yang sama | Di assessing terbukti satu tanggal tidak pernah punya dua nilai hujan berbeda |
| 7 | `harga_satuan` kosong | 253 | **Dipulihkan** dari `menu_harga.csv` | Di assessing terbukti harga yang terisi selalu sama dengan tabel menu |
| 8a | `jumlah` kosong atau tidak masuk akal | 501 | **Dipulihkan** dari `total / (harga_satuan + harga_topping)` | Dipakai hanya bila hasilnya bulat dan berada di 1 sampai 5 |
| 8b | `jumlah` dan `total` sama-sama rusak | 13 | **Dipisah** ke `transaksi_tidak_valid.csv` | Pemulihan ambigu; lebih jujur ditandai daripada ditebak |
| 9 | `total` tidak sesuai rumus | 418 | **Dihitung ulang** | `total = jumlah x (harga_satuan + harga_topping)` |
| 11 | Kualitas data per hari | 365 hari | **Ditandai** di `kualitas_harian.csv` | Lihat bagian 3 |

---

## 3. Status kualitas per hari (`kualitas_harian.csv`)

| Status | Jumlah hari | Artinya | Cara memakainya |
|---|---|---|---|
| `lengkap` | 351 | Data harian utuh | Pakai normal |
| `tutup` | 7 | Gerai tutup (18 sampai 24 Maret 2026, asumsi libur Lebaran) | Penjualan **nol sebenarnya**; boleh dipakai sebagai nol |
| `hilang` | 3 | Gerai buka, tetapi tidak ada catatan (25 Nov 2025, 27 Mar 2026, 17 Apr 2026) | **Jangan diisi nol**; tandai hilang |
| `sebagian` | 4 | Tidak ada transaksi jam 18.00 ke atas (17 Nov, 28 Nov, 16 Des 2025, 11 Feb 2026) | Total harian terlalu rendah; pertimbangkan dikeluarkan dari pelatihan model |

Hari tanpa baris dikenali dari data, lalu dibedakan antara `tutup` dan `hilang` memakai `kalender_asumsi.csv`.

---

## 4. Kondisi `transaksi_bersih.csv`

| Kolom | Nilai kosong | Catatan |
|---|---|---|
| `jam` | 433 | Tidak bisa dipulihkan (lihat langkah 5c dan 5d) |
| `topping` | 11.123 | **Bukan data hilang**, artinya tanpa topping |
| Kolom lain | 0 | |

Format akhir: `tanggal` = `YYYY-MM-DD`, `jam` = `HH:MM`, `jumlah` 1 sampai 5, harga dan total berupa bilangan bulat rupiah, `hari_hujan` = Ya/Tidak, `status` = selesai.

---

## 5. Pemeriksaan ketepatan terhadap referensi

Hasil dibandingkan dengan `transaksi_bersih_referensi.csv` (jawaban benar dari generator). Jam yang kosong tidak ikut dibandingkan.

| Pemeriksaan | Hasil |
|---|---|
| Baris referensi | 17.153 |
| Baris hasil cleaning | 17.140 |
| Baris berhasil dipulihkan | 17.140 (**99,92%**) |
| Baris hasil yang tidak ada di referensi | 0 |

| Kolom | Cocok | Dari | Persen |
|---|---|---|---|
| tanggal | 17.140 | 17.140 | 100% |
| menu | 17.140 | 17.140 | 100% |
| topping | 17.140 | 17.140 | 100% |
| jumlah | 17.140 | 17.140 | 100% |
| harga_satuan | 17.140 | 17.140 | 100% |
| harga_topping | 17.140 | 17.140 | 100% |
| total | 17.140 | 17.140 | 100% |
| hari_hujan | 17.140 | 17.140 | 100% |
| status | 17.140 | 17.140 | 100% |
| jam (yang terisi) | 16.707 | 16.707 | 100% |

13 baris yang tersisa adalah baris yang jumlah dan totalnya sama-sama rusak; wajar tidak bisa dipulihkan.

---

## 6. Cara memakai hasil (untuk tim Gen AI dan Full-Stack)

| Berkas di `data/clean/` | Fungsi |
|---|---|
| `transaksi_bersih.csv` | Data penjualan bersih, satu baris = satu penjualan. Dasar agregasi harian, dashboard, dan pelatihan model |
| `kualitas_harian.csv` | Status tiap hari (lengkap, tutup, hilang, sebagian) dan penanda libur kuliah. Pakai untuk membedakan hari tutup dari hari tanpa catatan |
| `log_cleaning.csv` | Catatan jumlah terdampak per langkah |
| `transaksi_batal.csv` | Transaksi batal, hanya untuk analisis pembatalan |
| `transaksi_tidak_valid.csv` | 13 baris yang tidak bisa dipulihkan, tidak dipakai |

Catatan pemakaian:
- Agregasi penjualan harian boleh memakai seluruh baris di `transaksi_bersih.csv` walau `jam` kosong.
- Analisis jam ramai hanya memakai baris dengan `jam` terisi.
- Pembagian data latih dan uji untuk model sebaiknya **berdasarkan waktu**, bukan acak.
- Hari berstatus `sebagian` dan `hilang` jangan diperlakukan sebagai penjualan nol.

---

## 7. Keterbatasan

- Data sintetis; kekotoran dibuat oleh generator dengan pola sederhana, sehingga pemulihan hampir sempurna. Pada data UMKM nyata, hasil seperti ini tidak bisa diharapkan.
- Rumus pemulihan `jumlah` bergantung pada `total` yang benar. Bila keduanya rusak, baris dibuang dari data bersih (13 baris).
- Jam kosong dan jam tidak valid tidak diimputasi, sehingga analisis jam ramai memakai sedikit lebih sedikit baris daripada analisis harian.
- Perbedaan hari hujan dan tidak hujan, serta pengaruh libur kuliah, adalah **asumsi tim** yang ditanam di generator, bukan temuan dari perilaku pembeli asli.
