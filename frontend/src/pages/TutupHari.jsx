import { useEffect, useState } from 'react';
import { rupiah } from '../api';
import { ambilPreview, ambilRekap, kirimRekap } from '../tutupHariApi';

const UANG_MAKSIMAL = 100000000;

const warnaStatus = {
  loading: 'bg-blue-50 text-blue-800',
  sukses: 'bg-green-50 text-green-800',
  gagal: 'bg-red-50 text-red-800',
};

export default function TutupHari({ onLihatRiwayat }) {
  const [preview, setPreview] = useState(null);
  const [rekap, setRekap] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galatMuat, setGalatMuat] = useState('');
  const [uang, setUang] = useState('');
  const [hujan, setHujan] = useState(false);
  const [status, setStatus] = useState({ tipe: 'idle', pesan: '' });

  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    let dibatalkan = false;

    (async () => {
      try {
        const p = await ambilPreview();
        if (dibatalkan) return;
        setPreview(p);

        if (p.sudah_ditutup) {
          const r = await ambilRekap(p.tanggal);
          if (dibatalkan) return;
          setRekap(r.data);
          setHujan(r.data.hari_hujan === true);
        } else {
          setRekap(null);
        }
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

  async function simpan(e) {
    e.preventDefault();
    if (uang === '') {
      return setStatus({
        tipe: 'gagal',
        pesan: 'Isi uang hasil hitungan dengan angka.',
      });
    }
    const angka = Number(uang);
    if (angka > UANG_MAKSIMAL) {
      return setStatus({
        tipe: 'gagal',
        pesan: 'Uang hasil hitungan terlalu besar. Maksimal Rp100.000.000.',
      });
    }
    if (
      preview.sudah_ditutup &&
      !window.confirm(
        'Hari ini sudah ditutup. Menyimpan lagi akan menimpa rekap sebelumnya. Lanjutkan?',
      )
    ) {
      return;
    }

    setStatus({ tipe: 'loading', pesan: 'Menyimpan rekap...' });
    try {
      const hasil = await kirimRekap({
        tanggal: preview.tanggal,
        uang_hitungan: angka,
        hari_hujan: hujan,
      });
      setRekap(hasil.data);
      setPreview((p) => ({ ...p, sudah_ditutup: true }));
      setStatus({ tipe: 'sukses', pesan: hasil.pesan });
    } catch (err) {
      setStatus({ tipe: 'gagal', pesan: err.message });
    }
  }

  if (memuat) {
    return (
      <p className="p-6 text-center text-gray-600">
        Memuat... (jika lama, server sedang bangun, tunggu sebentar)
      </p>
    );
  }
  if (galatMuat) {
    return (
      <div className="space-y-3 p-6 text-center">
        <p className="text-red-700">{galatMuat}</p>
        <button
          type="button"
          onClick={cobaLagi}
          className="rounded-lg border px-4 py-2"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  const sibuk = status.tipe === 'loading';

  return (
    <div className="space-y-6">
      {preview.sudah_ditutup && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Hari ini sudah ditutup. Menyimpan lagi akan menimpa rekap sebelumnya.
        </p>
      )}

      <section className="space-y-2 rounded-xl border bg-white p-4 shadow-sm">
        <h2 className="font-semibold">
          Ringkasan hari ini ({preview.tanggal})
        </h2>
        <p className="text-2xl font-bold">{rupiah(preview.total_sistem)}</p>
        <p className="text-sm text-gray-600">
          {preview.jumlah_transaksi} transaksi
        </p>
        {preview.rincian.length === 0 ? (
          <p className="text-sm text-gray-500">Belum ada penjualan hari ini.</p>
        ) : (
          <ul className="divide-y text-sm">
            {preview.rincian.map((r) => (
              <li key={r.menu} className="flex justify-between py-2">
                <span>
                  {r.menu} ({r.porsi} porsi)
                </span>
                <span>{rupiah(r.omzet)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form
        onSubmit={simpan}
        className="space-y-4 rounded-xl border bg-white p-4 shadow-sm"
      >
        <label className="block">
          <span className="text-sm font-medium">Uang hasil hitungan (Rp)</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={9}
            value={uang}
            onChange={(e) =>
              setUang(
                e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, ''),
              )
            }
            placeholder="contoh: 250000"
            className="mt-1 w-full rounded-lg border p-3"
          />
          {uang !== '' && (
            <span className="text-sm text-gray-500">{rupiah(uang)}</span>
          )}
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={hujan}
            onChange={(e) => setHujan(e.target.checked)}
          />
          Hari ini hujan
        </label>

        <button
          type="submit"
          disabled={sibuk}
          className="w-full rounded-lg bg-amber-500 p-3 font-semibold text-white disabled:opacity-60"
        >
          {sibuk
            ? 'Memproses...'
            : preview.sudah_ditutup
              ? 'Perbarui Rekap'
              : 'Tutup Hari & Simpan Rekap'}
        </button>
      </form>

      {status.tipe !== 'idle' && (
        <p
          role="status"
          className={`rounded-lg p-3 text-sm ${warnaStatus[status.tipe]}`}
        >
          {status.pesan}
        </p>
      )}

      {rekap && (
        <section
          className={`space-y-2 rounded-xl p-4 text-center ${
            rekap.selisih === 0
              ? 'bg-green-100 text-green-900'
              : 'bg-red-100 text-red-900'
          }`}
        >
          <p className="text-2xl font-bold">
            {rekap.selisih === 0
              ? 'Sesuai'
              : rekap.selisih > 0
                ? `Lebih ${rupiah(rekap.selisih)}`
                : `Kurang ${rupiah(Math.abs(rekap.selisih))}`}
          </p>
          <p className="text-sm">
            Sistem {rupiah(rekap.total_sistem)} · Hitungan{' '}
            {rupiah(rekap.uang_hitungan)}
          </p>
          {rekap.selisih !== 0 && (
            <button
              type="button"
              onClick={onLihatRiwayat}
              className="rounded-lg border border-current px-3 py-1 text-sm"
            >
              Telusuri di riwayat transaksi
            </button>
          )}
        </section>
      )}
    </div>
  );
}
