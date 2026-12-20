#!/usr/bin/env python3
"""
Generator data sintetis penjualan Pisang Keju Kaisar (Capstone Asah 2026, tim A26-CS243)

Menghasilkan 1 tahun transaksi (365 hari) yang SENGAJA kotor, supaya ada tahap
assessing, cleaning (Data Science) dan preprocessing (Gen AI).

Berkas keluaran (di folder --out):
  transaksi_mentah.csv            data kotor, input untuk assessing dan cleaning
  transaksi_bersih_referensi.csv  jawaban benar untuk memeriksa hasil cleaning (JANGAN dipakai sebagai input)
  kunci_kekotoran.csv             daftar tiap kekotoran yang disisipkan beserta cara pemulihannya
  menu_harga.csv                  menu, topping, harga (dari foto panel menu gerai; konfirmasi harga topping Oreo)
  kalender_asumsi.csv             kalender simulasi: libur kuliah, hari tutup, hari tanpa data

Pakai:  python generate_data_sintetis.py --out . --seed 2026
Ubah harga: edit menu_harga.csv lalu jalankan ulang (skrip membaca berkas itu jika ada).

SEMUA angka pola (jam buka, jumlah transaksi per hari, bobot menu, peluang hujan, libur kuliah)
adalah ASUMSI TIM, bukan data UMKM. Jelaskan ini di README.
"""
import argparse
import os
from datetime import date, timedelta

import numpy as np
import pandas as pd

# ---------------------------------------------------------------- parameter
START = date(2025, 11, 1)
END = date(2026, 10, 31)           # 365 hari, seluruhnya sebelum tanggal demo
TARGET_BASE_ROWS = 18000           # jumlah transaksi dasar (sebelum duplikat)
JAM_BUKA, JAM_TUTUP = 15, 22       # ASUMSI: buka 15.00, transaksi terakhir sebelum 22.00
JAM_BOBOT = {15: .05, 16: .09, 17: .14, 18: .17, 19: .18, 20: .16, 21: .15}  # dinormalkan di bawah

LIBUR_KULIAH = [(date(2026, 1, 5), date(2026, 2, 8)),     # ASUMSI libur semester ganjil
                (date(2026, 7, 6), date(2026, 8, 23))]    # ASUMSI libur semester genap
TUTUP = [(date(2026, 3, 18), date(2026, 3, 24))]          # ASUMSI tutup sekitar Lebaran

F_DOW = {0: 1.00, 1: 1.00, 2: 1.00, 3: 1.00, 4: 1.05, 5: 0.85, 6: 0.65}
F_LIBUR_KULIAH = 0.55
F_HUJAN = 0.72                      # narasumber: hujan menurunkan pembeli
P_HUJAN_BULAN = {1: .60, 2: .55, 3: .45, 4: .30, 5: .20, 6: .10,
                 7: .06, 8: .06, 9: .10, 10: .25, 11: .45, 12: .55}

DEFAULT_MENU = [   # harga dari foto panel menu gerai; bobot_popularitas = ASUMSI tim (acuan: label Best Seller / Rekomendasi di panel)
    ("menu", "Pisang Original", 11000, .06),
    ("menu", "Pisang Keju", 14000, .14),            # Rekomendasi
    ("menu", "Pisang Coklat", 14000, .08),
    ("menu", "Pisang Coklat Keju", 14000, .17),     # Best Seller
    ("menu", "Pisang Tiramisu", 14000, .09),        # Rekomendasi
    ("menu", "Pisang Taro", 14000, .04),
    ("menu", "Pisang Matcha", 15000, .05),          # di panel tertulis "Macha"
    ("menu", "Pisang Meses Keju", 15000, .09),      # Rekomendasi
    ("menu", "Pisang Milo", 15000, .12),            # Best Seller
    ("menu", "Pisang Choco Oreo", 15000, .06),
    ("menu", "Pisang Choco Crunchy", 16000, .10),   # Best Seller; di panel tertulis "Cruncy"
    ("topping", "Oreo", 5000, .20),                 # harga pada panel tampak ditempel stiker; konfirmasi ke PIC
    ("topping", "Milo", 3000, .15),
    ("topping", "Glaze", 3000, .13),
    ("topping", "Keju", 4000, .30),
    ("topping", "Coklat", 4000, .22),
]
P_TOPPING = 0.35
JUMLAH_P = {1: .60, 2: .25, 3: .09, 4: .04, 5: .02}
P_BATAL = 0.025

# laju kekotoran (proporsi baris)
R = dict(tanggal_format=.04, jam_titik=.03, jam_kosong=.02, jam_luar=.005,
         menu_tulisan=.05, topping_tulisan=.03, jumlah_kosong=.015, jumlah_aneh=.015,
         harga_kosong=.015, harga_string=.02, total_salah=.025, total_string=.02,
         hujan_encoding=.05, hujan_kosong=.015, duplikat=.025)


def in_ranges(d, ranges):
    return any(a <= d <= b for a, b in ranges)


def daterange(a, b):
    d = a
    while d <= b:
        yield d
        d += timedelta(days=1)


def rupiah(v):
    return "Rp" + f"{int(v):,}".replace(",", ".")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=".")
    ap.add_argument("--seed", type=int, default=2026)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    rng = np.random.default_rng(a.seed)

    # ---- menu & harga (baca berkas jika ada, supaya harga bisa diganti)
    menu_path = os.path.join(a.out, "menu_harga.csv")
    if os.path.exists(menu_path):
        mh = pd.read_csv(menu_path)
    else:
        mh = pd.DataFrame(DEFAULT_MENU, columns=["jenis", "nama", "harga", "bobot_popularitas"])
        mh.to_csv(menu_path, index=False)
    menu = mh[mh.jenis == "menu"].reset_index(drop=True)
    top = mh[mh.jenis == "topping"].reset_index(drop=True)
    pm = (menu.bobot_popularitas / menu.bobot_popularitas.sum()).to_numpy()
    pt = (top.bobot_popularitas / top.bobot_popularitas.sum()).to_numpy()
    harga_menu = dict(zip(menu.nama, menu.harga))
    harga_top = dict(zip(top.nama, top.harga))

    # ---- kalender simulasi
    days = list(daterange(START, END))
    tutup = [d for d in days if in_ranges(d, TUTUP)]
    kandidat = [d for d in days if d not in tutup and not in_ranges(d, LIBUR_KULIAH) and d.weekday() < 5]
    idx = rng.permutation(len(kandidat))
    hilang = sorted(kandidat[i] for i in idx[:3])         # lupa mencatat seharian
    sebagian = sorted(kandidat[i] for i in idx[3:7])      # hanya tercatat sebelum 18.00

    faktor, hujan_hari = [], {}
    for d in days:
        if d in tutup:
            faktor.append(0.0)
            hujan_hari[d] = False
            continue
        hujan = rng.random() < P_HUJAN_BULAN[d.month]
        hujan_hari[d] = hujan
        f = F_DOW[d.weekday()]
        if in_ranges(d, LIBUR_KULIAH):
            f *= F_LIBUR_KULIAH
        if hujan:
            f *= F_HUJAN
        u = rng.random()
        if u < .03:
            f *= 1.35        # acara kampus / hari ramai
        elif u < .06:
            f *= 0.70        # hari sepi mendadak
        f *= float(np.exp(rng.normal(0, .12)))
        faktor.append(f)
    faktor = np.array(faktor)
    base = TARGET_BASE_ROWS / faktor.sum()
    counts = rng.poisson(base * faktor)
    for d, c in zip(days, counts):
        if d in hilang:
            counts[days.index(d)] = 0

    # ---- transaksi bersih (ground truth dasar)
    jb = np.array(list(JAM_BOBOT.keys()))
    jp = np.array(list(JAM_BOBOT.values()), dtype=float)
    jp = jp / jp.sum()
    jmlh = np.array(list(JUMLAH_P.keys()))
    jmlp = np.array(list(JUMLAH_P.values()))
    rows = []
    for d, c in zip(days, counts):
        for _ in range(int(c)):
            hh = int(rng.choice(jb, p=jp))
            mm = int(rng.integers(0, 60))
            if d in sebagian and hh >= 18:
                continue
            m = menu.nama[int(rng.choice(len(menu), p=pm))]
            t = top.nama[int(rng.choice(len(top), p=pt))] if rng.random() < P_TOPPING else ""
            n = int(rng.choice(jmlh, p=jmlp))
            hs = int(harga_menu[m])
            ht = int(harga_top[t]) if t else 0
            rows.append(dict(tanggal=d, hh=hh, mm=mm, menu=m, jumlah=n, topping=t,
                             harga_satuan=hs, harga_topping=ht, total=n * (hs + ht),
                             hari_hujan="Ya" if hujan_hari[d] else "Tidak",
                             status="batal" if rng.random() < P_BATAL else "selesai"))
    base_df = pd.DataFrame(rows).sort_values(["tanggal", "hh", "mm"]).reset_index(drop=True)
    base_df["id_transaksi"] = [f"TRX-{i + 1:06d}" for i in range(len(base_df))]
    base_df["jam"] = base_df.hh.map("{:02d}".format) + ":" + base_df.mm.map("{:02d}".format)
    base_df["tanggal"] = base_df.tanggal.map(lambda x: x.isoformat())
    cols = ["id_transaksi", "tanggal", "jam", "menu", "jumlah", "topping", "harga_satuan",
            "harga_topping", "total", "hari_hujan", "status"]
    base_df = base_df[cols]

    # ---- referensi bersih = transaksi 'selesai' dengan nilai benar
    ref = base_df[base_df.status == "selesai"].copy()
    ref.to_csv(os.path.join(a.out, "transaksi_bersih_referensi.csv"), index=False)

    # ---- sisipkan kekotoran
    raw = base_df.astype(object).copy()
    raw["uid"] = range(len(raw))
    N = len(raw)
    key = []
    touched = set()

    def pick(rate, col, eligible=None):
        pool = np.arange(N) if eligible is None else np.array(eligible)
        pool = [i for i in pool if (i, col) not in touched]
        k = int(round(rate * N))
        return list(rng.choice(pool, size=min(k, len(pool)), replace=False))

    def put(i, col, new, jenis, cara):
        old = raw.at[i, col]
        raw.at[i, col] = new
        touched.add((i, col))
        key.append(dict(uid=i, kolom=col, jenis_kekotoran=jenis, nilai_mentah=new,
                        nilai_benar=old, cara_pemulihan=cara))

    # tanggal: format beragam
    for i in pick(R["tanggal_format"], "tanggal"):
        d = date.fromisoformat(raw.at[i, "tanggal"])
        new = d.strftime("%d/%m/%Y") if rng.random() < .5 else f"{d.day}-{d.month}-{d.strftime('%y')}"
        put(i, "tanggal", new, "format_tanggal_beragam", "Parse ke YYYY-MM-DD (urutan hari-bulan-tahun)")
    # jam
    for i in pick(R["jam_titik"], "jam"):
        put(i, "jam", raw.at[i, "jam"].replace(":", "."), "format_jam_beragam", "Ganti titik menjadi titik dua lalu parse")
    for i in pick(R["jam_kosong"], "jam"):
        put(i, "jam", None, "jam_kosong", "Tidak bisa dipulihkan; isi dengan imputasi atau biarkan (agregasi harian tetap aman)")
    for i in pick(R["jam_luar"], "jam"):
        put(i, "jam", str(rng.choice(["03:15", "06:10", "23:40", "00:25", "12:05"])),
            "jam_di_luar_jam_buka", "Tandai tidak valid (jam buka 15.00-21.59); perlakukan sebagai kosong")
    # menu: penulisan tidak seragam
    for i in pick(R["menu_tulisan"], "menu"):
        m = raw.at[i, "menu"]
        opsi = [m.lower(), m.upper(), m + " ", " " + m, m.replace("Keju", "Kju"),
                m.replace("Coklat", "Cokelat"), m.replace("Choco", "Coco")]
        new = opsi[int(rng.integers(0, len(opsi)))]
        put(i, "menu", new, "penulisan_menu_tidak_seragam", "Strip spasi, samakan huruf, petakan ke daftar menu baku (menu_harga.csv)")
    # topping: penulisan
    for i in pick(R["topping_tulisan"], "topping", eligible=[j for j in range(N) if raw.at[j, "topping"]]):
        t = raw.at[i, "topping"]
        new = [t.lower(), t.upper(), t + " "][int(rng.integers(0, 3))]
        put(i, "topping", new, "penulisan_topping_tidak_seragam", "Strip spasi dan samakan huruf")
    # jumlah
    for i in pick(R["jumlah_kosong"], "jumlah"):
        put(i, "jumlah", None, "jumlah_kosong", "Pulihkan: total / (harga_satuan + harga_topping)")
    for i in pick(R["jumlah_aneh"], "jumlah"):
        put(i, "jumlah", int(rng.choice([0, -1, 10, 20, 100])), "jumlah_tidak_masuk_akal",
            "Pulihkan dari total / (harga_satuan + harga_topping), atau tandai invalid")
    # harga satuan
    for i in pick(R["harga_kosong"], "harga_satuan"):
        put(i, "harga_satuan", None, "harga_satuan_kosong", "Pulihkan dari menu_harga.csv berdasarkan menu baku")
    for i in pick(R["harga_string"], "harga_satuan"):
        put(i, "harga_satuan", rupiah(raw.at[i, "harga_satuan"]), "angka_berformat_teks", "Hapus 'Rp' dan titik, ubah ke integer")
    # total
    for i in pick(R["total_salah"], "total"):
        delta = int(rng.choice([-5000, -3000, -2000, -1000, 1000, 2000, 3000, 6000]))
        put(i, "total", int(raw.at[i, "total"]) + delta, "total_tidak_sesuai_rumus",
            "Hitung ulang: jumlah x (harga_satuan + harga_topping)")
    for i in pick(R["total_string"], "total"):
        put(i, "total", rupiah(raw.at[i, "total"]), "angka_berformat_teks", "Hapus 'Rp' dan titik, ubah ke integer")
    # hari hujan
    peta = {"Ya": ["ya", "YA", "Y", "1", "TRUE", "hujan"], "Tidak": ["tidak", "TIDAK", "N", "0", "FALSE", "tidak hujan"]}
    for i in pick(R["hujan_encoding"], "hari_hujan"):
        v = raw.at[i, "hari_hujan"]
        put(i, "hari_hujan", peta[v][int(rng.integers(0, 6))], "encoding_hari_hujan_beragam", "Petakan ke Ya/Tidak")
    for i in pick(R["hujan_kosong"], "hari_hujan"):
        put(i, "hari_hujan", None, "hari_hujan_kosong", "Pulihkan dari baris lain pada tanggal yang sama (nilai terbanyak)")

    # status batal bukan kekotoran, tetapi harus dikeluarkan dari penjualan
    for i in raw.index[raw.status == "batal"]:
        key.append(dict(uid=i, kolom="status", jenis_kekotoran="transaksi_batal", nilai_mentah="batal",
                        nilai_benar="(bukan penjualan)", cara_pemulihan="Keluarkan dari penjualan; simpan hanya untuk analisis pembatalan"))

    # duplikat persis
    dup = sorted(rng.choice(N, size=int(round(R["duplikat"] * N)), replace=False))
    dupset = set(int(i) for i in dup)
    order = []
    for i in range(N):
        order.append(i)
        if i in dupset:
            order.append(i)
    final = raw.iloc[order].reset_index(drop=True)   # tetap bertipe object (angka tidak berubah jadi 4.0)

    # nomor baris berkas (header = baris 1)
    first, second = {}, {}
    for pos, u in enumerate(final.uid):
        (second if u in first else first)[int(u)] = pos + 2
    idmap = dict(zip(raw.uid, raw.id_transaksi))
    for k in key:
        k["id_transaksi"] = idmap[k["uid"]]
        k["baris_file"] = first[int(k["uid"])]
    for u in dupset:
        key.append(dict(uid=u, id_transaksi=idmap[u], baris_file=second[u], kolom="(seluruh baris)",
                        jenis_kekotoran="duplikat_persis", nilai_mentah="baris sama dengan baris " + str(first[u]),
                        nilai_benar="(satu baris saja)", cara_pemulihan="drop_duplicates()"))
    for d in hilang:
        key.append(dict(uid="", id_transaksi="", baris_file="", kolom="tanggal", jenis_kekotoran="hari_tanpa_data_tak_terduga",
                        nilai_mentah=d.isoformat(), nilai_benar="gerai buka tetapi tidak ada catatan",
                        cara_pemulihan="Beda dengan hari tutup (lihat kalender_asumsi.csv); jangan diisi nol, tandai hilang"))
    for d in sebagian:
        key.append(dict(uid="", id_transaksi="", baris_file="", kolom="tanggal", jenis_kekotoran="hari_tercatat_sebagian",
                        nilai_mentah=d.isoformat(), nilai_benar="hanya transaksi sebelum 18.00 yang tercatat",
                        cara_pemulihan="Tandai total harian tidak lengkap; pertimbangkan dikeluarkan dari pelatihan"))
    for d in tutup:
        key.append(dict(uid="", id_transaksi="", baris_file="", kolom="tanggal", jenis_kekotoran="hari_tutup",
                        nilai_mentah=d.isoformat(), nilai_benar="gerai tutup (asumsi libur Lebaran)",
                        cara_pemulihan="Bukan data hilang; penjualan sebenarnya nol"))

    keydf = pd.DataFrame(key)[["id_transaksi", "baris_file", "kolom", "jenis_kekotoran",
                               "nilai_mentah", "nilai_benar", "cara_pemulihan"]]
    keydf.to_csv(os.path.join(a.out, "kunci_kekotoran.csv"), index=False)
    final.drop(columns=["uid"]).to_csv(os.path.join(a.out, "transaksi_mentah.csv"), index=False)

    kal = pd.DataFrame({
        "tanggal": [d.isoformat() for d in days],
        "libur_kuliah": [int(in_ranges(d, LIBUR_KULIAH)) for d in days],
        "tutup": [int(d in tutup) for d in days],
        "hari_tanpa_data_tak_terduga": [int(d in hilang) for d in days],
        "hari_tercatat_sebagian": [int(d in sebagian) for d in days]})
    kal.to_csv(os.path.join(a.out, "kalender_asumsi.csv"), index=False)

    # ---- ringkasan
    print("baris mentah:", len(final), "| baris dasar:", len(base_df), "| referensi bersih:", len(ref))
    print("hari ada data:", ref.tanggal.nunique(), "dari", len(days), "| tutup:", len(tutup),
          "| hilang:", len(hilang), "| sebagian:", len(sebagian))
    print(keydf.jenis_kekotoran.value_counts().to_string())


if __name__ == "__main__":
    main()
