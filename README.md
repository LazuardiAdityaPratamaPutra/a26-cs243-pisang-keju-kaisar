# Pisang Keju Kaisar: Pembukuan Harian untuk UMKM

Website pencatatan dan pembukuan penjualan harian untuk UMKM **Pisang Keju Kaisar** (Surabaya), dibuat oleh tim **A26-CS243** pada program **Asah 2026** (led by Dicoding, supported by GoTo).

**Aplikasi:** https://pisang-keju-kaisar.vercel.app/
**Kode sumber:** https://github.com/LazuardiAdityaPratamaPutra/a26-cs243-pisang-keju-kaisar

> **Catatan penting:** aplikasi ini adalah **prototipe untuk demonstrasi dan validasi** bersama pemilik usaha, bukan alat operasional langsung. Seluruh angka penjualan yang tampil di dashboard dan perkiraan adalah **data contoh (sintetis)** buatan tim, bukan data penjualan aktual UMKM.

---

## Daftar isi

1. [Latar belakang](#latar-belakang)
2. [Fitur](#fitur)
3. [Cara memakai](#cara-memakai)
4. [Teknologi](#teknologi)
5. [Arsitektur](#arsitektur)
6. [Struktur folder](#struktur-folder)
7. [Menjalankan di laptop](#menjalankan-di-laptop)
8. [Variabel lingkungan](#variabel-lingkungan)
9. [Dokumentasi API](#dokumentasi-api)
10. [Data contoh](#data-contoh)
11. [Model perkiraan penjualan](#model-perkiraan-penjualan)
12. [Pengujian](#pengujian)
13. [Deploy](#deploy)
14. [Batasan prototipe](#batasan-prototipe)
15. [Sumber data, API, dan pustaka](#sumber-data-api-dan-pustaka)
16. [Tim](#tim)

---

## Latar belakang

Pisang Keju Kaisar adalah usaha olahan pisang goreng di Surabaya yang dijalankan pemilik (Bapak Ahmad) bersama istri, dengan pembeli utama mahasiswa.

**Masalah yang diselesaikan.** Penjualan masih dicatat manual di buku dan baru dijumlahkan setelah gerai tutup (sekitar pukul 22.00). Akibatnya pembukuan berlangsung hingga pukul 00.00 sampai 01.00, bahkan pernah sampai 02.00 karena mencari selisih hitungan (contoh: kurang Rp11.000). Jam tidur berkurang dan waktu untuk membuat konten promosi menjadi terbatas.

**Sumber masalah.** Masalah ini disampaikan langsung oleh pemilik dalam wawancara pada **21 Oktober 2026** dan disepakati sebagai use case: *Digitalisasi Pencatatan dan Pembukuan Penjualan Harian yang Lebih Cepat dan Minim Selisih*.

**Pengguna sasaran.** Pemilik usaha sebagai pengguna utama, dan istri sebagai pengguna pendukung. Aplikasi dibuka lewat browser di HP, tanpa instalasi.

**Manfaat yang diharapkan.** Pembukuan lebih cepat, selisih lebih mudah ditelusuri, serta waktu istirahat dan waktu untuk promosi digital bertambah.

---

## Fitur

### Fitur utama (alur wajib UMKM)

| Fitur | Penjelasan |
|---|---|
| **Catat penjualan** | Pilih menu, topping, dan jumlah. Satu pesanan boleh berisi beberapa menu dan disimpan sekali klik. Total dihitung otomatis termasuk harga topping |
| **Riwayat hari ini** | Daftar catatan lengkap dengan jam. Catatan yang salah bisa **diubah jumlahnya**, **dibatalkan**, atau **dihapus**, dan total ikut berubah |
| **Tutup Hari** | Menampilkan total dan rincian per menu, membandingkannya dengan uang hasil hitungan pemilik, menunjukkan **Sesuai**, **Lebih**, atau **Kurang** beserta besar selisihnya, lalu menyimpan rekap harian |
| **Penanda hari hujan** | Pemilik menandai hari hujan saat menyimpan rekap (cuaca tidak diambil otomatis) |
| **Telusuri selisih** | Dari hasil Tutup Hari, pemilik bisa langsung membuka riwayat transaksi untuk mencari catatan yang salah |

### Fitur pendukung (usulan tim)

| Fitur | Penjelasan |
|---|---|
| **Dashboard penjualan** | Kartu ringkasan, tren omzet harian, omzet mingguan, menu terlaris, topping terpopuler, jam ramai, serta perbandingan hari hujan dan tidak hujan. Ada filter rentang tanggal |
| **Perkiraan omzet** | Perkiraan penjualan harian hingga 14 hari ke depan dari model buatan tim, berlabel **Estimasi** dan **Data contoh** |
| **Asisten tanya-jawab** | Pemilik bertanya tentang penjualan dalam bahasa sehari-hari, dijawab berdasarkan data penjualan. Pertanyaan yang datanya tidak ada dijawab "informasi belum ada" |

Aturan hitung yang dipakai di seluruh aplikasi:

- Hanya transaksi berstatus **selesai** yang dihitung (transaksi batal tidak).
- Rata-rata per hari hanya memakai hari berstatus **lengkap**.
- Omzet mingguan hanya memakai **minggu penuh** Senin sampai Minggu.
- Rumus total: `jumlah × (harga menu + harga topping)`. Total selalu dihitung di server dan harga selalu diambil dari database.

---

## Cara memakai

1. Buka aplikasi di browser HP.
2. Tab **Catat**: pilih menu, topping, dan jumlah, lalu tekan **Tambah** untuk menambah menu lain ke pesanan yang sama, atau langsung **Simpan Penjualan**.
3. Kalau ada catatan yang salah, buka **Riwayat hari ini** lalu pilih **Ubah**, **Batalkan**, atau **Hapus**.
4. Setelah gerai tutup, buka tab **Tutup Hari**, isi **uang hasil hitungan**, centang **Hari ini hujan** bila perlu, lalu simpan. Hasilnya **Sesuai** atau besar selisihnya.
5. Tab **Dashboard** menampilkan ringkasan dan grafik penjualan.
6. `[ISI: tab Chatbot/Asisten, bila sudah dipasang di aplikasi]`

---

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, Recharts |
| Backend | Node.js (versi 20 atau lebih baru), Express 5, Joi (validasi), pg (PostgreSQL) |
| Database | PostgreSQL (Neon) |
| Model perkiraan | Python, FastAPI, scikit-learn, joblib `[ISI: sesuaikan dengan kode tim AI Engineer]` |
| Asisten | Gemini API (Google AI Studio) |
| Hosting | Vercel (frontend), Render (Backend) |
| Kualitas kode | ESLint, Prettier |

---

## Arsitektur

```mermaid
flowchart LR
    P["Pemilik (browser HP)"] --> F["Frontend React<br/>Vercel"]
    F --> B["Backend Express<br/>REST API"]
    B --> D[("PostgreSQL<br/>Neon")]
    B --> M["Layanan perkiraan<br/>FastAPI + model"]
    B --> G["Gemini API<br/>Asisten"]
```

Alur singkat:

1. Pemilik membuka website di HP. Website mengirim data ke backend.
2. Backend memvalidasi, menghitung total di server, lalu menyimpannya ke database.
3. Pada **Tutup Hari**, backend menghitung total, rincian per menu, dan selisih dengan uang hitungan, lalu menyimpan rekap harian.
4. **Dashboard** membaca data langsung dari database lewat API, jadi ikut berubah saat ada transaksi baru.
5. **Perkiraan** diambil dari layanan model, dan **Asisten** mengambil data penjualan dari database lalu meminta jawaban dari Gemini API.

---

## Struktur folder

```text
.
├── backend/
│   ├── server.js                  titik masuk server
│   └── src/
│       ├── server/                pembuatan aplikasi Express
│       ├── routes/                penggabung rute semua fitur
│       ├── middlewares/           validasi dan penanganan galat
│       ├── exceptions/            kelas galat (400, 404, 500, dan seterusnya)
│       ├── utils/                 fungsi bantu
│       └── services/              satu folder per fitur
│           ├── penjualan/         catat, riwayat, ubah, batalkan, hapus
│           ├── tutup-hari/        pratinjau, rekap, dan buka rekap
│           └── dashboard/         tujuh endpoint ringkasan dan grafik
│               ├── routes/        alamat API
│               ├── controller/    menerima permintaan dan membalas
│               ├── validator/     skema validasi (Joi)
│               └── repositories/  query ke database
├── frontend/
│   ├── public/                    logo dan ikon
│   └── src/
│       ├── pages/                 halaman: Catat, Tutup Hari, Dashboard
│       ├── components/            komponen bersama dan komponen dashboard
│       ├── hooks/                 pemuatan data
│       └── assets/
├── db/
│   ├── database_pisang_keju_kaisar.sql   skema dan data contoh
│   └── 02_sequence.sql                   penomoran ID transaksi baru
└── README.md
```

`[ISI: lokasi layanan model perkiraan dan asisten milik tim AI Engineer di repositori ini, bila ada]`

Pola yang dipakai di backend: **route → controller → repository**, dengan validasi (Joi) sebelum controller. Menambah fitur baru berarti menambah satu folder di `backend/src/services/`.

---

## Menjalankan di laptop

### Prasyarat

- Node.js 20 atau lebih baru dan npm
- Database PostgreSQL (akun gratis di [Neon](https://neon.tech) sudah cukup)
- Git
- `[ISI: Python 3.x, bila ingin menjalankan layanan perkiraan]`

### 1. Ambil kode

```bash
git clone https://github.com/LazuardiAdityaPratamaPutra/a26-cs243-pisang-keju-kaisar.git
cd a26-cs243-pisang-keju-kaisar
```

### 2. Siapkan database

Jalankan dua berkas di folder `db/` **berurutan** pada database kosong (lewat `psql`, pgAdmin, atau SQL Editor Neon):

1. `db/database_pisang_keju_kaisar.sql` membuat tabel `menu`, `topping`, `rekap_harian`, `transaksi`, dan mengisi data contoh.
2. `db/02_sequence.sql` membuat penomoran ID untuk transaksi baru dari aplikasi.

Cek hasilnya:

```sql
SELECT COUNT(*) FROM transaksi;       -- 17140
SELECT COUNT(*) FROM rekap_harian;    -- 365
```

### 3. Jalankan backend

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# isi DATABASE_URL di file .env
npm run dev
```

Backend berjalan di `http://localhost:3000`. Cek di browser: `http://localhost:3000/api/menu`.

### 4. Jalankan frontend

Di terminal lain:

```bash
cd frontend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev
```

Buka alamat yang tampil (biasanya `http://localhost:5173`). Saat pengembangan lokal, `VITE_API_URL` dibiarkan kosong karena permintaan `/api` diteruskan ke backend lewat proxy Vite.

Untuk mencoba dari HP di jaringan Wi-Fi yang sama: `npm run dev -- --host`, lalu buka alamat **Network** yang tampil.

### 5. Layanan perkiraan dan asisten (opsional)

`[ISI: langkah menjalankan layanan Python dan layanan asisten oleh tim AI Engineer, termasuk perintah dan port yang dipakai]`

### Perintah berguna

| Perintah | Fungsi |
|---|---|
| `npm run dev` (backend) | Jalankan server dengan muat ulang otomatis |
| `npm start` (backend) | Jalankan server untuk produksi |
| `npm run dev` (frontend) | Jalankan frontend |
| `npm run build` (frontend) | Bangun versi produksi |
| `npm run lint` (frontend) | Periksa kode dengan ESLint |

---

## Variabel lingkungan

Berkas `.env` **tidak pernah** dimasukkan ke repositori. Salin dari `.env.example` lalu isi nilainya sendiri.

### Backend (`backend/.env`)

| Nama | Fungsi |
|---|---|
| `DATABASE_URL` | Alamat koneksi PostgreSQL (dari Neon) |
| `PORT` | Port server (bawaan 3000) |
| `FRONTEND_URL` | Alamat frontend yang diizinkan mengakses API |
| `NODE_ENV` | `development` atau `production` |
| `[ISI: GEMINI_API_KEY dan alamat layanan perkiraan, sesuai kode tim AI Engineer]` | Kunci dan alamat layanan AI |

### Frontend (`frontend/.env`)

| Nama | Fungsi |
|---|---|
| `VITE_API_URL` | Alamat backend. Kosongkan saat pengembangan lokal |

---

## Dokumentasi API

Semua alamat berawalan `/api`. Galat selalu berbentuk:

```json
{ "error": { "kode": "INPUT_TIDAK_VALID", "pesan": "Pilih menu terlebih dahulu." } }
```

| No | Metode | Alamat | Fungsi | Isi permintaan | Respons |
|---|---|---|---|---|---|
| 1 | GET | `/api/menu` | Daftar menu dan topping | tidak ada | 200 |
| 2 | GET | `/api/sales` | Riwayat dan total satu hari | `tanggal` (opsional, `YYYY-MM-DD`) | 200, 400 |
| 3 | POST | `/api/sales` | Catat penjualan (satu atau banyak menu) | `menu_id`, `topping_id`, `jumlah`, atau `items[]` | 201, 400 |
| 4 | PUT | `/api/sales/:id` | Ubah jumlah | `jumlah` | 200, 400, 403, 404 |
| 5 | POST | `/api/sales/:id/cancel` | Batalkan catatan | tidak ada | 200, 400, 403, 404 |
| 6 | DELETE | `/api/sales/:id` | Hapus catatan | tidak ada | 200, 403, 404 |
| 7 | GET | `/api/closing/preview` | Pratinjau Tutup Hari | `tanggal` (opsional) | 200, 400 |
| 8 | POST | `/api/closing` | Simpan rekap harian | `tanggal`, `uang_hitungan`, `hari_hujan` | 200, 400 |
| 9 | GET | `/api/closing/:tanggal` | Buka rekap harian | tidak ada | 200, 400, 404 |
| 10 | GET | `/api/dashboard/{ringkasan, tren-harian, tren-mingguan, menu-terlaris, topping, jam-ramai, hujan}` | Data dashboard (7 endpoint) | `dari`, `sampai`, `urut` | 200, 400 |
| 11 | GET | `/api/forecast` | Perkiraan omzet | `hari` (1 sampai 14, bawaan 7) | 200, 400, 500 |
| 12 | POST | `/api/chat` | Asisten tanya-jawab | `prompt`, `history` | 200, 400, 500 |

Aturan penting:

- **Catatan dari data contoh tidak boleh diubah.** Ubah, batalkan, dan hapus hanya berlaku untuk catatan yang dibuat dari aplikasi (kode 403 untuk data contoh).
- Tanggal Tutup Hari hanya boleh dari **1 November 2026** sampai hari ini. Rentang data contoh tidak bisa ditimpa.
- `uang_hitungan` berupa bilangan bulat tidak negatif, maksimal Rp100.000.000.
- Selisih Tutup Hari = uang hitungan − total sistem (positif berarti uang lebih, negatif berarti kurang).

### Contoh: catat satu pesanan dengan dua menu

```http
POST /api/sales
Content-Type: application/json

{
  "items": [
    { "menu_id": 2, "topping_id": 1, "jumlah": 1 },
    { "menu_id": 1, "jumlah": 2 }
  ]
}
```

### Contoh: simpan rekap harian

```http
POST /api/closing
Content-Type: application/json

{ "tanggal": "2026-12-08", "uang_hitungan": 250000, "hari_hujan": false }
```

`[ISI: contoh permintaan dan respons /api/forecast dan /api/chat setelah dicocokkan dengan kode terbaru]`

---

## Data contoh

Aplikasi memakai **data sintetis** buatan tim Data Science, disusun dari daftar menu dan harga dari narasumber serta pola dari wawancara, karena catatan penjualan UMKM masih di buku dan belum ada data digital.

| Keterangan | Nilai |
|---|---|
| Periode | 1 November 2025 sampai 31 Oktober 2026 (365 hari) |
| Transaksi bersih | 17.140 baris |
| Menu dan topping | 11 menu, 5 topping |
| Status hari | 351 lengkap, 7 tutup, 3 tanpa catatan, 4 data sebagian |
| Total omzet contoh | Rp435.354.000 |

Penanganan data kotor (duplikat, penulisan menu tidak seragam, angka berformat teks, jam tidak valid, total tidak sesuai rumus, dan seterusnya) dicatat oleh tim Data Science. Pemulihan nilai diperiksa terhadap berkas acuan, dan baris yang tidak bisa dipulihkan dipisahkan, bukan ditebak.

**Keterbatasan:** pola seperti selisih hari hujan dan tidak hujan, atau pengaruh libur kuliah, adalah **asumsi tim** yang ditanam saat membuat data, bukan temuan perilaku pembeli asli. `[ISI: tautan ke dokumentasi pembuatan data, assessing, cleaning, dan analisis di repositori Data Science]`

---

## Model perkiraan penjualan

`[ISI oleh tim AI Engineer]`

- **Masalah yang diselesaikan model:** `[ISI]`
- **Pengguna sasaran:** `[ISI]`
- **Cara masalah ditangani sebelum ada solusi:** `[ISI]`
- **Data dan tahap preprocessing:** `[ISI]`
- **Perbandingan model** (dilatih pada data latih dan uji yang sama, dengan metrik yang sama):

| Model | `[ISI: metrik 1, misalnya MAE]` | `[ISI: metrik 2, misalnya RMSE]` | Keterangan |
|---|---|---|---|
| `[ISI: model 1]` | `[ISI]` | `[ISI]` | `[ISI]` |
| `[ISI: model 2]` | `[ISI]` | `[ISI]` | `[ISI]` |

- **Model terpilih dan alasannya:** `[ISI]`
- **Keterbatasan:** model dilatih dari data sintetis, sehingga hasilnya selalu ditampilkan sebagai **Estimasi** dan **Data contoh**.

---

## Pengujian

| Cakupan | Cara |
|---|---|
| Endpoint backend | Postman (alamat, isi permintaan, dan hasil yang diharapkan tiap endpoint) |
| Tampilan dan alur di HP | Uji manual lewat browser HP |
| Uji bersama pemilik | Demo kepada Bapak Ahmad, masukannya dicatat |
| Pencatatan hasil | `[ISI: tautan spreadsheet "Catatan Uji A26-CS243"]` |

Skenario yang diuji antara lain: catat satu dan banyak menu, input kosong atau tidak valid ditolak dengan pesan yang jelas, ubah, batalkan, dan hapus catatan (total ikut berubah), Tutup Hari dengan uang pas, lebih, dan kurang Rp11.000, serta angka dashboard dibandingkan dengan hitungan manual dari dataset.

---

## Deploy

| Bagian | Layanan | Catatan |
|---|---|---|
| Frontend | Vercel | https://pisang-keju-kaisar.vercel.app/ |
| Backend | Backend | https://a26-cs243-pisang-keju-kaisar.onrender.com |
| Database | Neon (PostgreSQL) | Kata sandi hanya di variabel lingkungan layanan hosting |

Kunci API dan kata sandi disimpan sebagai **variabel lingkungan** di layanan hosting, tidak pernah di repositori.

Bila backend memakai paket gratis yang "tidur" saat tidak dipakai, permintaan pertama bisa lambat. Aplikasi menampilkan tulisan **Memuat...** dan tombol **Coba lagi** untuk keadaan itu.

---

## Batasan prototipe

Yang **tidak** dikerjakan dalam proyek ini:

- Integrasi WhatsApp (termasuk chatbot WhatsApp), pembayaran digital, aplikasi pesan-antar, dan marketplace
- Pencatatan nama atau data pribadi pembeli, pengeluaran, dan stok bahan
- Akun terpisah per pengguna (prototipe memakai satu akun bersama pemilik dan istri)
- Penggunaan data penjualan nyata dan penyempurnaan perkiraan dengan data nyata
- Data cuaca otomatis (hari hujan ditandai sendiri oleh pemilik)
- Proses bisnis lain di luar fokus: antrian di gerai, kenaikan harga minyak, penurunan penjualan saat libur kuliah, dan pembuatan konten promosi

---

## Sumber data, API, dan pustaka

### Data

| Data | Sumber dan izin |
|---|---|
| Daftar menu, harga, dan topping | Narasumber (pemilik usaha), diizinkan untuk keperluan capstone pada wawancara 21 Oktober 2026, tanpa data identitas pelanggan |
| Pola penjualan | Keterangan wawancara dan data sintetis buatan tim, parameter dan asumsi pola didokumentasikan oleh tim Data Science |
| Logo | Milik UMKM Pisang Keju Kaisar |

### API

| API | Fungsi |
|---|---|
| Gemini API (Google AI Studio) | Menjawab pertanyaan pemilik pada fitur Asisten, hanya berdasarkan data penjualan yang diambil dari backend |

### Pustaka utama

| Pustaka | Fungsi |
|---|---|
| React, Vite | Antarmuka web dan peralatan build |
| Tailwind CSS | Gaya tampilan |
| Recharts | Grafik dashboard |
| Fontsource (Lilita One, Plus Jakarta Sans) | Font yang dibundel di aplikasi |
| Express, cors, dotenv | Server dan konfigurasi |
| Joi | Validasi input |
| pg | Koneksi PostgreSQL |
| ESLint, Prettier | Kualitas dan format kode |
| `[ISI: FastAPI, scikit-learn, joblib, pandas, numpy, dan pustaka lain yang dipakai tim AI Engineer]` | Model perkiraan |

---

## Tim

**ID Tim:** A26-CS243 | **Learning path:** AI Full-Stack Developer, Data Science, dan Next-Gen AI Engineer

| Nama | Peran | Tanggung jawab utama |
|---|---|---|
| Lazuardi Aditya Pratama Putra | AI Full-Stack Developer (ketua) | Pencatatan penjualan, penyimpanan data, API, hosting, dan penyatuan fitur |
| Ahmad Zayyan Rizqi Falah | AI Full-Stack Developer | Tutup Hari dan rekap harian, validasi input dan umpan balik aksi, integrasi dashboard |
| Steven Krisna Putra | Data Science Specialist | Data sintetis penjualan: pembuatan, assessing, dan cleaning |
| Weka Surajati Sudanta | Data Science Specialist | Analisis data, temuan, rekomendasi, dan spesifikasi dashboard |
| Yosua Arthur Panogian Siburian | Next-Gen AI Engineer | Model perkiraan penjualan dan REST API model |
| Fauzan Zaki | Next-Gen AI Engineer | Asisten tanya-jawab dan tampilan perkiraan |

---

*Proyek ini dibuat untuk keperluan capstone Asah 2026 dan bukan produk komersial.*
