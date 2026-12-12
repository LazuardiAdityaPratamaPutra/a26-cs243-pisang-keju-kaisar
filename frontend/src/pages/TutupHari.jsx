import { useEffect, useState } from 'react';
import { rupiah } from '../api';
import { tanggalPanjang } from '../format';
import { ambilPreview, ambilRekap, kirimRekap } from '../tutupHariApi';
import GalatMuat from '../components/GalatMuat';
import { IkonCek, IkonKunci, IkonNaik, IkonTurun } from '../components/Ikon';
import { KerangkaTutupHari } from '../components/Kerangka';
import Status from '../components/Status';

const UANG_MAKSIMAL = 100000000;

function Hasil({ rekap, onLihatRiwayat }) {
  const sesuai = rekap.selisih === 0;
  const lebih = rekap.selisih > 0;
  const kelas = sesuai
    ? 'hasil-sesuai'
    : lebih
      ? 'hasil-lebih'
      : 'hasil-kurang';
  const judul = sesuai
    ? 'Sesuai'
    : lebih
      ? `Lebih ${rupiah(rekap.selisih)}`
      : `Kurang ${rupiah(Math.abs(rekap.selisih))}`;
  const ikon = sesuai ? (
    <IkonCek className="h-8 w-8" />
  ) : lebih ? (
    <IkonNaik className="h-8 w-8" />
  ) : (
    <IkonTurun className="h-8 w-8" />
  );

  return (
    <section className={`hasil ${kelas} muncul p-5`}>
      <div className="flex items-center gap-3.5">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/20">
          {ikon}
        </span>
        <p className="font-display text-[30px] leading-none">{judul}</p>
      </div>
      <dl className="mt-4 space-y-1.5 border-t-2 border-dashed border-white/40 pt-3 text-[15px]">
        <div className="flex justify-between gap-4">
          <dt>Total sistem</dt>
          <dd className="font-bold tabular-nums">
            {rupiah(rekap.total_sistem)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>Uang hitungan</dt>
          <dd className="font-bold tabular-nums">
            {rupiah(rekap.uang_hitungan)}
          </dd>
        </div>
      </dl>
      {!sesuai && (
        <button
          type="button"
          onClick={onLihatRiwayat}
          className="tombol-kecil mt-4 w-full text-tinta"
        >
          Telusuri di riwayat transaksi
        </button>
      )}
    </section>
  );
}

export default function TutupHari({ onLihatRiwayat }) {
  const [preview, setPreview] = useState(null);
  const [rekap, setRekap] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galatMuat, setGalatMuat] = useState('');
  const [percobaan, setPercobaan] = useState(0);
  const [uang, setUang] = useState('');
  const [hujan, setHujan] = useState(false);
  const [status, setStatus] = useState({ tipe: 'idle', pesan: '' });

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

  if (memuat) return <KerangkaTutupHari />;
  if (galatMuat) return <GalatMuat pesan={galatMuat} onCoba={cobaLagi} />;

  const sibuk = status.tipe === 'loading';

  return (
    <div className="space-y-8 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8 lg:space-y-0">
      {preview.sudah_ditutup && (
        <p className="flex items-start gap-3 rounded-2xl border-2 border-madu bg-[#fff0cf] p-3.5 text-[15px] font-semibold text-[#6b4300] lg:col-span-2 lg:rounded-xl lg:border">
          <IkonKunci className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            Hari ini sudah ditutup. Menyimpan lagi akan menimpa rekap
            sebelumnya.
          </span>
        </p>
      )}

      <section aria-labelledby="judul-struk">
        <div className="struk-bungkus">
          <div className="struk px-5 py-6 lg:px-8 lg:py-8">
            <div className="text-center lg:text-left">
              <h2
                id="judul-struk"
                className="font-display text-2xl leading-none"
              >
                Struk hari ini
              </h2>
              <p className="mt-1.5 text-sm text-redup">
                {tanggalPanjang(preview.tanggal)}
              </p>
            </div>

            <div className="garis my-4" />

            {preview.rincian.length === 0 ? (
              <div className="py-2 text-center">
                <p className="font-semibold">Belum ada penjualan hari ini.</p>
                <p className="mt-1 text-sm text-redup">
                  Catat penjualan dulu, lalu kembali ke sini untuk menutup hari.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {preview.rincian.map((r) => (
                  <li
                    key={r.menu}
                    className="flex items-baseline justify-between gap-3"
                  >
                    <span className="min-w-0">
                      <span className="font-semibold">{r.menu}</span>{' '}
                      <span className="text-sm text-redup">
                        {r.porsi} porsi
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums">
                      {rupiah(r.omzet)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="garis my-4" />

            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-bold">Total sistem</p>
                <p className="text-sm text-redup">
                  {preview.jumlah_transaksi} transaksi
                </p>
              </div>
              <p className="font-display text-[38px] leading-none tabular-nums">
                {rupiah(preview.total_sistem)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-8 lg:sticky lg:top-8 lg:space-y-6">
        <form onSubmit={simpan} className="nampan space-y-5 p-4 pb-5 lg:p-6">
          <label className="block">
            <span className="text-[15px] font-bold">Uang hasil hitungan</span>
            <span className="mt-2 flex overflow-hidden rounded-2xl border-2 border-daun bg-white focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-madu">
              <span className="grid place-items-center bg-pisang px-4 font-display text-2xl">
                Rp
              </span>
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
                className="min-w-0 flex-1 bg-transparent px-4 py-3.5 font-display text-3xl tabular-nums outline-none placeholder:font-sans placeholder:text-base placeholder:text-redup/60"
              />
            </span>
            {uang !== '' && (
              <span className="mt-1.5 block text-sm font-semibold text-redup tabular-nums">
                {rupiah(uang)}
              </span>
            )}
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-tepi bg-white px-4 py-3">
            <span className="font-semibold">Hari ini hujan</span>
            <input
              type="checkbox"
              className="peer sr-only"
              checked={hujan}
              onChange={(e) => setHujan(e.target.checked)}
            />
            <span
              aria-hidden="true"
              className="relative h-8 w-14 shrink-0 rounded-full border-2 border-daun bg-pisang-muda transition-colors peer-checked:bg-daun-muda peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-madu after:absolute after:top-1/2 after:left-0.5 after:h-5 after:w-5 after:-translate-y-1/2 after:rounded-full after:bg-daun after:transition-transform after:content-[''] peer-checked:after:translate-x-7 peer-checked:after:bg-white"
            />
          </label>

          <button
            type="submit"
            disabled={sibuk}
            className="tombol-utama w-full"
          >
            {sibuk
              ? 'Memproses...'
              : preview.sudah_ditutup
                ? 'Perbarui Rekap'
                : 'Tutup Hari & Simpan Rekap'}
          </button>
        </form>

        <Status tipe={status.tipe} pesan={status.pesan} />

        {rekap && <Hasil rekap={rekap} onLihatRiwayat={onLihatRiwayat} />}
      </div>
    </div>
  );
}
