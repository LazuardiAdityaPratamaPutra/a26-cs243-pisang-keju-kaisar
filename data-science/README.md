# Data Science: Pisang Keju Kaisar

Data, notebook, dan dokumentasi jalur Data Science Tim A26-CS243 (Asah 2026).

> **Data sintetis.** Seluruh data dibuat tim dengan skrip generator (seed 2026) berdasarkan daftar menu dan harga pada panel menu gerai. Pola hujan, libur kuliah, jam ramai, dan bobot menu adalah asumsi tim, bukan penjualan aktual UMKM. Hasil analisis berlabel "Data contoh".

## Struktur folder

    data-science/
    |-- data/
    |   |-- raw/           data mentah (transaksi_mentah, menu_harga, kalender_asumsi)
    |   |-- clean/         hasil cleaning (transaksi_bersih, kualitas_harian, log_cleaning, transaksi_batal, transaksi_tidak_valid)
    |   |-- analisis/      agregasi untuk analisis dan angka acuan dashboard (agregat_*.csv)
    |   |-- reference/     kunci jawaban untuk memeriksa cleaning (bukan input)
    |   |-- siap_impor/    SQL dan CSV untuk database
    |   `-- serah_data/    bukti serah terima data ke tim Gen AI
    |-- docs/              catatan assessing, log cleaning, catatan analisis, kamus data, spesifikasi dashboard, gambar
    |-- notebooks/         01_assessing, 02_cleaning, 03_analisis, 04_siap_impor
    `-- script/            generate_data_sintetis.py (pembuat data sintetis)

## Cara kerja

1. **Pembuatan data:** `script/generate_data_sintetis.py` membuat 365 hari transaksi yang sengaja kotor.
   Contoh: `python script/generate_data_sintetis.py --out <folder> --seed 2026`
2. **Assessing:** `notebooks/01_assessing.ipynb` menilai kualitas data mentah. Catatan: `docs/catatan_assessing.md`
3. **Cleaning:** `notebooks/02_cleaning.ipynb` (12 langkah, diperiksa terhadap data referensi). Catatan: `docs/log_cleaning.md`
4. **Analisis:** `notebooks/03_analisis.ipynb` menjawab lima pertanyaan bisnis dan memeriksa ketepatan. Catatan: `docs/catatan_analisis.md`
5. **Siap impor database:** `notebooks/04_siap_impor.ipynb` menghasilkan berkas di `data/siap_impor/`

Notebook dijalankan di Google Colab. Variabel `BASE` pada tiap notebook menunjuk ke `/content/drive/MyDrive/Capstone-data/`. Ubah sesuai lokasi folder data Anda.

## Hasil utama (data sintetis, 1 Nov 2025 sampai 31 Okt 2026)

- 17.140 transaksi bersih, omzet Rp435.354.000, 27.743 porsi
- Cleaning: 17.140 dari 17.153 baris referensi pulih (99,92%); 13 baris tidak valid dipisahkan
- Status hari: 351 lengkap, 7 tutup, 3 hilang, 4 sebagian
- Menu terlaris: Pisang Coklat Keju (17,5% porsi); topping terpopuler: Keju (29,7%)
- Puncak penjualan pukul 19.00; omzet hari hujan sekitar 28,6% lebih rendah (asumsi data sintetis)

## Dokumen

| Berkas | Isi |
|---|---|
| `docs/catatan_assessing.md` | Hasil penilaian kualitas data |
| `docs/log_cleaning.md` | 12 langkah cleaning, alasan, dan cara pakai data untuk tim lain |
| `docs/catatan_analisis.md` | Temuan, rekomendasi, dan pemeriksaan ketepatan |
| `docs/kamus_data_bersih.md` | Kamus data dan aturan pakai |
| `docs/spesifikasi_dashboard.md` | Spesifikasi dan angka acuan dashboard |
| `docs/gambar/` | Visualisasi hasil analisis |

## Serah terima ke tim lain

- Tim Gen AI: data bersih, status harian, dan catatan cleaning (`data/serah_data/`)
- Tim Full-Stack: `data/siap_impor/database_pisang_keju_kaisar.sql`, yang diimpor ke database dan diuji di Catatan Uji (tab Uji Database dan Query)

## Keterbatasan

- Data sintetis; pola yang ditemukan adalah pola yang ditanam generator, bukan perilaku pembeli sebenarnya
- Tidak ada data kanal penjualan, metode bayar, atau data pembeli
- Rekomendasi bersifat usulan dan perlu dikonfirmasi dengan data nyata dan pemilik usaha

Penyusun: Weka Surajati Sudanta (Data Science Specialist) dan Steven Krisna Putra (Data Science Specialist).
