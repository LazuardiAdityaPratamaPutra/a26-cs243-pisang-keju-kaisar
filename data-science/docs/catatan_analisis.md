# Catatan Analisis Data: Penjualan Pisang Keju Kaisar

**Tim:** A26-CS243 | **Penyusun:** Weka Surajati Sudanta (Data Science) | **Notebook:** `notebooks/03_analisis.ipynb`
**Data:** `data/clean/transaksi_bersih.csv` dan `data/clean/kualitas_harian.csv` (hasil `02_cleaning.ipynb`)

> **Seluruh angka berasal dari data contoh (sintetis), bukan data penjualan aktual UMKM.** Pola hujan, libur kuliah, jam ramai, dan bobot menu adalah asumsi tim yang ditanam di generator. Dokumen ini menjelaskan cara membaca data dan menjawab pertanyaan bisnis, bukan menyimpulkan perilaku pembeli yang sebenarnya.

---

## 1. Tujuan dan pertanyaan bisnis

Analisis ini mendukung masalah prioritas UMKM (pencatatan dan pembukuan harian) dengan menyajikan gambaran penjualan yang nanti tampil di dashboard. Lima pertanyaan bisnis dari Project Plan:

1. Menu apa yang paling laku per hari dan per minggu?
2. Bagaimana tren penjualan harian dan mingguan?
3. Topping apa yang paling sering dipilih?
4. Jam berapa penjualan paling ramai? (asumsi tim)
5. Seberapa berbeda penjualan pada hari hujan dan tidak hujan? (asumsi tim)

---

## 2. Data dan aturan analisis

| Aspek | Keterangan |
|---|---|
| Data | 17.140 transaksi, 27.743 porsi, 1 November 2025 sampai 31 Oktober 2026 |
| Satuan | Satu baris = satu penjualan; omzet = jumlah x (harga_satuan + harga_topping) |
| Ukuran "laku" | Jumlah porsi dan omzet (urutannya bisa berbeda karena harga menu berbeda) |

Aturan yang dipakai agar perbandingan adil (berdasarkan `kualitas_harian.csv`):

- **Rata-rata per hari hanya memakai hari berstatus `lengkap` (351 hari).** Hari tutup bukan hari jualan, sedangkan hari hilang dan sebagian membuat rata-rata terlalu rendah.
- **Perbandingan hari dalam minggu dan hujan dibuat di luar libur kuliah (267 hari)** agar efek libur tidak tercampur.
- **Jam ramai hanya memakai baris dengan jam terisi** (433 baris jam kosong tidak ikut).
- **Tren mingguan hanya memakai minggu penuh Senin sampai Minggu (51 minggu).** Minggu yang memuat hari tutup, hilang, atau sebagian ditandai.

---

## 3. Eksplorasi data (EDA)

| Temuan | Nilai |
|---|---|
| Rata-rata transaksi per hari (hari lengkap) | 48,7 |
| Rata-rata omzet per hari (hari lengkap) | Rp1.236.923 |
| Rata-rata porsi per transaksi | 1,62 |
| Nilai transaksi: rata-rata dan median | Rp25.400 dan Rp18.000 |

Bentuk sebaran:
- **Porsi dan total per transaksi tidak normal**, miring ke kanan (skewness 1,67 dan 1,76): kebanyakan pembeli mengambil 1 porsi. Untuk satu transaksi, **median lebih mewakili daripada rata-rata**.
- **Omzet harian di luar libur kuliah mendekati normal** (skewness 0,16; uji Shapiro-Wilk p = 0,23). Omzet hari hujan dan hari tidak hujan juga normal (p = 0,97 dan 0,43). Rata-rata omzet harian karena itu aman dipakai sebagai ukuran.
- Normalnya omzet harian adalah akibat cara generator membuat data, bukan bukti bahwa penjualan asli berdistribusi normal.

Gambar: `docs/gambar/01_eda_sebaran.png`

---

## 4. Hasil per pertanyaan

### Pertanyaan 1: Menu terlaris

| Menu | Porsi | % porsi | Omzet |
|---|---|---|---|
| Pisang Coklat Keju | 4.862 | 17,5 | Rp74.806.000 |
| Pisang Keju | 3.921 | 14,1 | Rp60.279.000 |
| Pisang Milo | 3.209 | 11,6 | Rp52.498.000 |
| Pisang Choco Crunchy | 2.690 | 9,7 | Rp46.731.000 |
| Pisang Meses Keju | 2.458 | 8,9 | Rp40.373.000 |
| Pisang Tiramisu | 2.412 | 8,7 | Rp37.238.000 |
| Pisang Coklat | 2.183 | 7,9 | Rp33.605.000 |
| Pisang Original | 1.753 | 6,3 | Rp21.681.000 |
| Pisang Choco Oreo | 1.627 | 5,9 | Rp26.516.000 |
| Pisang Matcha | 1.433 | 5,2 | Rp23.326.000 |
| Pisang Taro | 1.195 | 4,3 | Rp18.301.000 |

- **Pisang Coklat Keju menjadi nomor 1 pada setiap hari dalam minggu dan pada 40 dari 51 minggu penuh.**
- Tiga menu teratas (Coklat Keju, Keju, Milo) menyumbang **43,2%** porsi.
- Urutan porsi dan omzet sedikit berbeda: Choco Oreo (1.627 porsi) menghasilkan omzet lebih besar daripada Original (1.753 porsi) karena harganya lebih tinggi.

Gambar: `02_menu_terlaris.png`, `03_menu_per_hari.png`

### Pertanyaan 2: Tren harian dan mingguan

- Penjualan relatif stabil sepanjang tahun, kecuali turun tajam saat libur kuliah. **Rata-rata omzet mingguan: Rp9.858.250 (minggu normal) vs Rp5.427.667 (libur kuliah), sekitar 45% lebih rendah.**
- Pola hari dalam minggu (di luar libur kuliah): **Jumat tertinggi (Rp1.596.861)**, Senin sampai Kamis stabil (Rp1,42 sampai 1,46 juta), Sabtu Rp1.318.400, **Minggu terendah (Rp1.002.282)**.
- Pola bulanan: omzet harian terendah pada Januari 2026 (Rp736.355), serta Juli dan Agustus 2026 (sekitar Rp0,97 sampai 0,98 juta) yang bertepatan dengan libur kuliah. Tertinggi pada Mei 2026 (Rp1.449.290).

Gambar: `04_tren_harian.png`, `05_tren_mingguan.png`, `06_pola_hari_bulan.png`

### Pertanyaan 3: Topping

| Topping | Transaksi | % dari transaksi bertopping | Omzet topping |
|---|---|---|---|
| Keju | 1.788 | 29,7 | Rp11.616.000 |
| Coklat | 1.308 | 21,7 | Rp8.544.000 |
| Oreo | 1.233 | 20,5 | Rp9.760.000 |
| Milo | 904 | 15,0 | Rp4.332.000 |
| Glaze | 784 | 13,0 | Rp3.852.000 |

- Hanya **35,1%** transaksi memakai topping; omzet dari topping **8,8%** dari total omzet.
- **Tidak ada pasangan menu-topping yang menonjol.** Proporsi tiap topping hampir sama di semua menu (Keju sekitar 27 sampai 31%), dan uji independensi chi-square memberi p = 0,30. Angka kombinasi terbesar hanya mengikuti popularitas menunya. Hal ini wajar pada data sintetis karena generator memilih topping secara acak tanpa melihat menunya.
- Omzet topping Oreo bergantung pada harga Rp5.000 yang masih perlu dikonfirmasi ke Bapak Ahmad.

Gambar: `07_topping.png` dan peta kombinasi menu-topping di notebook

### Pertanyaan 4: Jam ramai (asumsi tim)

| Jam | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|
| Transaksi per hari | 2,55 | 4,72 | 7,20 | 8,47 | **9,14** | 8,01 | 7,37 |

- Puncak pada **19.00**, tiga jam teratas 19.00, 18.00, dan 20.00.
- Jam 18.00 sampai 20.59 memuat **54,0%** transaksi. Jam 15.00 paling sepi.

Gambar: `08_jam_ramai.png`

### Pertanyaan 5: Hujan vs tidak hujan (asumsi tim)

| Kondisi | Hari | Transaksi/hari | Omzet/hari |
|---|---|---|---|
| Tidak hujan (di luar libur kuliah) | 195 | 59,2 | Rp1.497.544 |
| Hujan (di luar libur kuliah) | 72 | 41,7 | Rp1.069.542 |

- Omzet rata-rata hari hujan **28,6% lebih rendah**, dan pola ini konsisten pada setiap hari dalam minggu.
- Pada seluruh hari lengkap (termasuk libur kuliah) selisihnya serupa: 37,2 vs 53,0 transaksi per hari.
- Perbandingan dibuat di luar libur kuliah karena hujan lebih sering terjadi di musim hujan yang sebagian bertepatan dengan libur.

Gambar: `09_hujan.png`

---

## 5. Pemeriksaan ketepatan hasil

| Pemeriksaan | Hasil |
|---|---|
| Omzet harian dihitung dua cara berbeda | Sama |
| Total omzet bersih (Rp435.354.000) vs jumlah omzet per menu | Sama |
| Jumlah porsi bersih (27.743) vs jumlah porsi per menu | Sama |
| Baris hari lengkap = jam terisi + jam kosong | Sama (17.092 = 16.660 + 432) |
| Omzet harian dibandingkan dengan data referensi | Selisih hanya di 13 hari, sesuai 13 baris tidak valid (total Rp364.000) |

Agregat disimpan di `data/analisis/` sebagai acuan angka yang harus sama pada dashboard: `agregat_harian.csv`, `agregat_menu.csv`, `agregat_topping.csv`, `agregat_jam.csv`, `agregat_hujan.csv`, `agregat_mingguan.csv`.

---

## 6. Rekomendasi (usulan tim, untuk didiskusikan dengan Bapak Ahmad)

1. **Utamakan stok bahan untuk Coklat Keju, Keju, dan Milo**, karena hampir separuh porsi dan kehabisan di sana paling merugikan.
2. **Siapkan tenaga dan bahan paling siap pada 18.00 sampai 20.59**; jam 15.00 bisa dipakai untuk persiapan.
3. **Kurangi persiapan bahan saat hujan** (penjualan diperkirakan sekitar 29% lebih rendah), dan pertimbangkan promosi khusus hari hujan lewat kanal yang sudah ada.
4. **Rencanakan stok dan promosi saat libur kuliah**, karena penjualan turun sekitar 45%.
5. **Tawarkan topping secara aktif**, karena baru 35% transaksi memakainya. Keju adalah topping paling dipilih di semua menu sehingga bisa jadi tawaran utama; Coklat dan Oreo sebagai alternatif.

---

## 7. Keterbatasan

- Data satu tahun dan sintetis. Pola yang ditemukan adalah pola yang ditanam generator, sehingga angka seperti "28,6% lebih rendah saat hujan" tidak boleh dianggap berlaku pada penjualan asli.
- Harga topping Oreo (Rp5.000) perlu dikonfirmasi. Topping Keju pada Pisang Keju juga perlu dikonfirmasi karena keju sudah termasuk bawaan menu.
- Kombinasi menu-topping dibuat acak oleh generator, jadi tidak ada pola pasangan yang bermakna.
- Hari tutup, hilang, dan sebagian tidak diikutkan dalam rata-rata harian; jam kosong tidak diikutkan dalam analisis jam ramai.
- Tidak ada data kanal penjualan (gerai, WhatsApp, pesan-antar), metode bayar, maupun data pembeli.
- Hasil hanya untuk demonstrasi dan validasi prototipe, bukan dasar keputusan operasional langsung.
