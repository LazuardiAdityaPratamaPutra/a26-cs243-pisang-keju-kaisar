# Kamus Data Bersih: Penjualan Pisang Keju Kaisar

**Tim:** A26-CS243 \| **Penyusun:** Weka Surajati Sudanta (Data Science) \| **Sumber:** hasil `02_cleaning.ipynb`

> **Data contoh (sintetis).** Seluruh data dibuat tim dengan skrip generator (seed 2026\) berdasarkan daftar menu pada foto panel menu gerai. Pola hujan, libur kuliah, jam ramai, dan bobot menu adalah asumsi tim, bukan data penjualan aktual UMKM. Hasil model dari data ini harus diberi label **Estimasi** dan **Data contoh**.

Dokumen ini menjelaskan tiga berkas: `transaksi_bersih.csv` (satu baris per penjualan), `kualitas_harian.csv` (status tiap hari).

---

## 1\. `transaksi_bersih.csv`

17.140 baris, 1 November 2025 sampai 31 Oktober 2026\. Satu baris \= satu penjualan (satu menu dengan paling banyak satu topping tambahan).

| Kolom | Arti | Tipe | Nilai yang mungkin | Kosong? |
| :---- | :---- | :---- | :---- | :---- |
| `id_transaksi` | ID unik transaksi | teks | `TRX-000001` dan seterusnya (tidak berurutan penuh karena baris batal dan tidak valid dikeluarkan) | Tidak |
| `tanggal` | Tanggal transaksi | tanggal | `YYYY-MM-DD` | Tidak |
| `jam` | Jam transaksi | teks | `HH:MM`, hanya 15:00 sampai 21:59 | **Ya, 433 baris.** Tidak bisa dipulihkan |
| `menu` | Menu yang dibeli | teks | 11 nilai baku (lihat bagian 4\) | Tidak |
| `jumlah` | Porsi dibeli | bilangan bulat | 1 sampai 5 | Tidak |
| `topping` | Topping **tambahan berbayar** | teks | Oreo, Milo, Glaze, Keju, Coklat | **Ya, 11.123 baris. Artinya tanpa topping, bukan data hilang.** Jangan diimputasi |
| `harga_satuan` | Harga menu per porsi | bilangan bulat (rupiah) | 11.000 sampai 16.000 | Tidak |
| `harga_topping` | Harga topping tambahan per porsi | bilangan bulat (rupiah) | 0 bila tanpa topping; selain itu 3.000 sampai 5.000 | Tidak |
| `total` | Nilai transaksi | bilangan bulat (rupiah) | `jumlah x (harga_satuan + harga_topping)` | Tidak |
| `hari_hujan` | Hari itu hujan atau tidak (ditandai pemilik) | teks | `Ya` atau `Tidak`; satu nilai per tanggal | Tidak |
| `status` | Status transaksi | teks | Selalu `selesai` (transaksi batal sudah dipisahkan) | Tidak |

Catatan: topping bawaan menu (misalnya keju pada Pisang Keju) sudah termasuk harga menu dan tidak dimodelkan sebagai kolom.

---

## 2\. `kualitas_harian.csv`

365 baris, satu per tanggal, termasuk hari tanpa transaksi.

| Kolom | Arti | Tipe | Nilai |
| :---- | :---- | :---- | :---- |
| `tanggal` | Tanggal | tanggal | `YYYY-MM-DD` |
| `jumlah_transaksi` | Jumlah transaksi bersih pada hari itu | bilangan bulat | 0 pada hari tutup dan hilang |
| `status_hari` | Kualitas data hari itu | teks | `lengkap` (351 hari), `tutup` (7), `hilang` (3), `sebagian` (4) |
| `libur_kuliah` | Penanda periode libur semester (asumsi tim) | 0/1 | 1 pada 5 Jan sampai 8 Feb 2026 dan 6 Jul sampai 23 Agu 2026 |

**Arti status hari (penting untuk model):**

| Status | Arti | Perlakuan yang disarankan |
| :---- | :---- | :---- |
| `lengkap` | Data harian utuh | Pakai normal |
| `tutup` | Gerai tutup (18 sampai 24 Maret 2026, simulasi Lebaran). Penjualan nol sebenarnya | Bukan hari jualan normal; jangan dicampur dengan hari buka |
| `hilang` | Gerai buka tetapi tidak ada catatan | **Jangan diisi nol**; tandai hilang |
| `sebagian` | Tidak ada transaksi setelah pukul 18.00, sehingga total hari itu terlalu rendah | Sebaiknya dikeluarkan dari pelatihan |

---

&nbsp;

## 3\. Daftar nilai baku

**Menu (11):** Pisang Original (Rp11.000); Pisang Keju, Pisang Coklat, Pisang Coklat Keju, Pisang Tiramisu, Pisang Taro (Rp14.000); Pisang Matcha, Pisang Meses Keju, Pisang Milo, Pisang Choco Oreo (Rp15.000); Pisang Choco Crunchy (Rp16.000).

**Topping tambahan (5):** Oreo (Rp5.000), Milo (Rp3.000), Glaze (Rp3.000), Keju (Rp4.000), Coklat (Rp4.000).

Catatan: harga topping Oreo masih perlu dikonfirmasi ke Bapak Ahmad. Nama pada panel tertulis "Macha" dan "Cruncy"; dataset memakai ejaan Use Case ("Matcha", "Crunchy").

---

## 4\. Aturan pakai untuk tim Gen AI

1. **Target perkiraan:** gunakan `omzet_model` (hanya hari lengkap). Jangan memperlakukan hari hilang atau sebagian sebagai penjualan nol.  
2. **Pembagian data berdasarkan waktu**, bukan acak. `usulan_split` dapat dipakai langsung atau diganti validasi bergulir (rolling-origin).  
3. **Fitur yang diketahui sebelumnya:** hari dalam minggu, `libur_kuliah`, dan `hari_hujan` (skenario). Fitur `lag` dan `rata7` hanya tersedia bila data hari-hari sebelumnya diketahui.  
4. **Sebaran:** omzet per transaksi miring ke kanan; omzet harian mendekati normal setelah libur kuliah dikendalikan. Transformasi log(1 \+ omzet) membantu model karena efek hujan dan libur berkali lipat.  
5. **Batas akurasi:** karena omzet harian adalah jumlah dari puluhan transaksi acak, ada batas bawah galat sekitar MAE Rp175 ribu (sekitar 12% dari rata-rata omzet). Model terbaik pada eksperimen Data Science mencapai MAPE sekitar 17% pada validasi 7 hari ke depan.  
6. **Label:** semua hasil perkiraan berlabel **Estimasi** dan **Data contoh**.

---

## 5\. Keterbatasan

- Data sintetis satu tahun; pola yang ditemukan adalah pola yang ditanam generator, bukan perilaku pembeli asli.  
- Tidak ada data kanal penjualan (gerai, WhatsApp, pesan-antar), metode bayar, atau data pembeli.  
- Hujan dan libur kuliah di luar periode data tidak diketahui; perkiraan ke depan memerlukan skenario.