import { useEffect, useState } from 'react';
import { panggil, rupiah } from '../api';
import { ribuan, tanggalPanjang } from '../format';
import GalatMuat from '../components/GalatMuat';
import { IkonCek, IkonMinus, IkonPlus } from '../components/Ikon';
import Memuat from '../components/Memuat';
import Status from '../components/Status';

const bersihkanJumlah = (teks) => teks.replace(/\D/g, '').replace(/^0+/, '');

export default function Catat() {
  const [menu, setMenu] = useState([]);
  const [topping, setTopping] = useState([]);
  const [menuId, setMenuId] = useState('');
  const [toppingId, setToppingId] = useState('');
  const [jumlah, setJumlah] = useState(1);
  const [status, setStatus] = useState({ tipe: 'idle', pesan: '' });
  const [riwayat, setRiwayat] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galatMuat, setGalatMuat] = useState('');
  const [percobaan, setPercobaan] = useState(0);
  const [editId, setEditId] = useState(null);
  const [editJumlah, setEditJumlah] = useState('');

  useEffect(() => {
    let dibatalkan = false;

    (async () => {
      try {
        const data = await panggil('/api/menu');
        const awal = await panggil('/api/sales');
        if (dibatalkan) return;
        setMenu(data.menu);
        setTopping(data.topping);
        setRiwayat(awal);
        setGalatMuat('');
      } catch (err) {
        if (!dibatalkan) setGalatMuat(err.message);
      } finally {
        if (!dibatalkan) setMemuat(false);
      }
    })();

    return () => {
      dibatalkan = true;
    };
  }, [percobaan]);

  function cobaLagi() {
    setMemuat(true);
    setGalatMuat('');
    setPercobaan((n) => n + 1);
  }

  async function muatRiwayat() {
    setRiwayat(await panggil('/api/sales'));
  }

  // Tampilkan "proses", jalankan aksi, lalu "berhasil" atau "gagal"
  async function jalankan(pesanProses, aksi) {
    setStatus({ tipe: 'loading', pesan: pesanProses });
    try {
      const hasil = await aksi();
      await muatRiwayat();
      setStatus({ tipe: 'sukses', pesan: hasil.pesan });
    } catch (err) {
      setStatus({ tipe: 'gagal', pesan: err.message });
    }
  }

  const sibuk = status.tipe === 'loading';
  const m = menu.find((x) => String(x.id) === menuId);
  const t = topping.find((x) => String(x.id) === toppingId);
  const total = m ? jumlah * (m.harga + (t ? t.harga : 0)) : 0;
  const ringkas = m
    ? `${m.nama}${t ? ` + ${t.nama}` : ''} × ${jumlah}`
    : 'Pilih menu dulu';

  function simpan(e) {
    e.preventDefault();
    if (!menuId) {
      return setStatus({ tipe: 'gagal', pesan: 'Pilih menu terlebih dahulu.' });
    }
    if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 99) {
      return setStatus({
        tipe: 'gagal',
        pesan: 'Jumlah harus angka bulat antara 1 dan 99.',
      });
    }
    jalankan('Menyimpan...', async () => {
      const hasil = await panggil('/api/sales', {
        method: 'POST',
        body: {
          menu_id: Number(menuId),
          topping_id: toppingId ? Number(toppingId) : null,
          jumlah,
        },
      });
      setMenuId('');
      setToppingId('');
      setJumlah(1);
      return { pesan: `Tersimpan: ${rupiah(hasil.data.total)}` };
    });
  }

  function simpanEdit(id) {
    const qty = Number(editJumlah);
    if (editJumlah === '' || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return setStatus({
        tipe: 'gagal',
        pesan: 'Jumlah harus angka bulat antara 1 dan 99.',
      });
    }
    jalankan('Menyimpan perubahan...', async () => {
      const hasil = await panggil(`/api/sales/${id}`, {
        method: 'PUT',
        body: { jumlah: qty },
      });
      setEditId(null);
      return hasil;
    });
  }

  function batalkan(id) {
    if (
      !window.confirm(
        'Batalkan catatan ini? Catatan tetap tampil, tapi tidak dihitung di total.',
      )
    ) {
      return;
    }
    jalankan('Membatalkan...', () =>
      panggil(`/api/sales/${id}/cancel`, { method: 'POST' }),
    );
  }

  function hapus(id) {
    if (!window.confirm('Hapus catatan ini? Tidak bisa dikembalikan.')) return;
    jalankan('Menghapus...', () =>
      panggil(`/api/sales/${id}`, { method: 'DELETE' }),
    );
  }

  if (memuat) return <Memuat />;
  if (galatMuat) return <GalatMuat pesan={galatMuat} onCoba={cobaLagi} />;

  return (
    <div className="space-y-8">
      <form onSubmit={simpan} className="nampan space-y-6 p-4 pb-5">
        <fieldset>
          <legend className="mb-2.5 text-[15px] font-bold">Menu</legend>
          <div className="grid grid-cols-2 gap-2.5">
            {menu.map((x) => {
              const aktif = String(x.id) === menuId;
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setMenuId(aktif ? '' : String(x.id))}
                  className="ubin"
                >
                  <span className="block text-[15px] leading-tight font-bold">
                    {x.nama}
                  </span>
                  <span className="harga mt-1 block text-sm tabular-nums">
                    {rupiah(x.harga)}
                  </span>
                  {aktif && (
                    <IkonCek className="absolute right-2.5 bottom-2.5 h-5 w-5 text-daun" />
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2.5 text-[15px] font-bold">
            Topping{' '}
            <span className="font-medium text-redup">(boleh kosong)</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              aria-pressed={toppingId === ''}
              onClick={() => setToppingId('')}
              className="chip"
            >
              Tanpa topping
            </button>
            {topping.map((x) => {
              const aktif = String(x.id) === toppingId;
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => setToppingId(aktif ? '' : String(x.id))}
                  className="chip"
                >
                  {x.nama}{' '}
                  <span className="harga font-semibold tabular-nums">
                    +{ribuan(x.harga)}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div role="group" aria-labelledby="label-jumlah">
          <p id="label-jumlah" className="mb-2.5 text-[15px] font-bold">
            Jumlah
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              onClick={() => setJumlah((j) => Math.max(1, j - 1))}
              className="langkah"
            >
              <IkonMinus className="h-6 w-6" />
            </button>
            <output
              aria-live="polite"
              className="w-16 text-center font-display text-4xl leading-none tabular-nums"
            >
              {jumlah}
            </output>
            <button
              type="button"
              aria-label="Tambah jumlah"
              onClick={() => setJumlah((j) => Math.min(99, j + 1))}
              className="langkah"
            >
              <IkonPlus className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="sticky bottom-[84px] z-[5] -mx-4 -mb-5 space-y-4 rounded-b-[22px] border-t-2 border-dashed border-daun/30 bg-susu px-4 pt-4 pb-5">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[15px] font-bold">Total</p>
              <p className="text-sm text-redup">{ringkas}</p>
            </div>
            <p className="font-display text-[34px] leading-none tabular-nums">
              {rupiah(total)}
            </p>
          </div>

          <button
            type="submit"
            disabled={sibuk}
            className="tombol-utama w-full"
          >
            {sibuk ? 'Memproses...' : 'Simpan Penjualan'}
          </button>
        </div>
      </form>

      <Status tipe={status.tipe} pesan={status.pesan} />

      <section aria-labelledby="judul-riwayat">
        <div className="struk-bungkus">
          <div className="struk px-5 py-6">
            <div className="text-center">
              <h2
                id="judul-riwayat"
                className="font-display text-2xl leading-none"
              >
                Riwayat hari ini
              </h2>
              <p className="mt-1.5 text-sm text-redup">
                {tanggalPanjang(riwayat?.tanggal)}
              </p>
            </div>

            <div className="garis my-4" />

            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-bold">Total hari ini</p>
                <p className="text-sm text-redup">
                  {riwayat?.jumlah_transaksi} transaksi
                </p>
              </div>
              <p className="font-display text-[34px] leading-none tabular-nums">
                {rupiah(riwayat?.total_hari ?? 0)}
              </p>
            </div>

            <div className="garis my-4" />

            {riwayat?.data.length === 0 ? (
              <div className="py-3 text-center">
                <p className="font-semibold">Belum ada penjualan hari ini.</p>
                <p className="mt-1 text-sm text-redup">
                  Pilih menu di atas, lalu simpan penjualan pertama.
                </p>
              </div>
            ) : (
              <ul className="daftar-struk">
                {riwayat?.data.map((r) => {
                  const batal = r.status === 'batal';
                  const mengedit = editId === r.id_transaksi;
                  return (
                    <li
                      key={r.id_transaksi}
                      className="py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p
                            className={`leading-snug font-bold ${batal ? 'text-redup line-through' : ''}`}
                          >
                            {r.menu}
                            {r.topping ? ` + ${r.topping}` : ''}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-redup">
                            <span className="tabular-nums">
                              {r.jam ?? '--:--'}
                            </span>
                            <span>{r.jumlah} porsi</span>
                            {batal && (
                              <span className="rounded-full bg-merah/10 px-2 py-0.5 text-xs font-bold text-[#9a2820]">
                                Dibatalkan
                              </span>
                            )}
                          </div>
                        </div>
                        <p
                          className={`shrink-0 font-bold tabular-nums ${batal ? 'text-redup line-through' : ''}`}
                        >
                          {rupiah(r.total)}
                        </p>
                      </div>

                      {mengedit ? (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={2}
                            aria-label="Jumlah baru"
                            value={editJumlah}
                            onChange={(e) =>
                              setEditJumlah(bersihkanJumlah(e.target.value))
                            }
                            className="h-11 w-20 rounded-xl border-2 border-daun bg-white text-center text-lg font-bold tabular-nums"
                          />
                          <button
                            type="button"
                            disabled={sibuk}
                            onClick={() => simpanEdit(r.id_transaksi)}
                            className="tombol-kecil tombol-isi"
                          >
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditId(null)}
                            className="tombol-kecil"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {!batal && (
                            <>
                              <button
                                type="button"
                                disabled={sibuk}
                                onClick={() => {
                                  setEditId(r.id_transaksi);
                                  setEditJumlah(String(r.jumlah));
                                }}
                                className="tombol-kecil"
                              >
                                Ubah
                              </button>
                              <button
                                type="button"
                                disabled={sibuk}
                                onClick={() => batalkan(r.id_transaksi)}
                                className="tombol-kecil"
                              >
                                Batalkan
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            disabled={sibuk}
                            onClick={() => hapus(r.id_transaksi)}
                            className="tombol-kecil tombol-bahaya"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
