import { useRef, useState } from 'react';
import Catat from './pages/Catat';
import Chatbot from './pages/Chatbot';
import Dashboard from './pages/Dashboard';
import TutupHari from './pages/TutupHari';
import { IkonCatat, IkonChat, IkonGrafik, IkonStruk } from './components/Ikon';
import { useObrolan } from './hooks/useObrolan';

const TAB = [
  {
    nama: 'catat',
    label: 'Catat',
    Ikon: IkonCatat,
    judul: 'Catat penjualan',
    ket: 'Pilih menu dan topping, atur jumlah, lalu simpan.',
  },
  {
    nama: 'tutup',
    label: 'Tutup Hari',
    Ikon: IkonStruk,
    judul: 'Tutup hari',
    ket: 'Cocokkan total sistem dengan uang hasil hitungan.',
  },
  { nama: 'dashboard', label: 'Dashboard', Ikon: IkonGrafik },
  { nama: 'chatbot', label: 'Chatbot', Ikon: IkonChat },
];

const HARI_INI = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
}).format(new Date());

function TitikBaru() {
  return (
    <span
      role="status"
      aria-label="Ada balasan baru"
      className="absolute top-1.5 right-3 h-2.5 w-2.5 rounded-full bg-merah ring-2 ring-daun lg:top-1/2 lg:right-4 lg:-translate-y-1/2 lg:ring-daun-tua"
    />
  );
}

export default function App() {
  const [halaman, setHalaman] = useState('catat');
  const [keranjang, setKeranjang] = useState([]);
  const halamanRef = useRef('catat');
  const { obrolan, kirim, tandaiDibaca } = useObrolan(halamanRef);

  function pindah(nama) {
    halamanRef.current = nama;
    setHalaman(nama);
    if (nama === 'chatbot') tandaiDibaca();
  }
  const lebar = halaman === 'dashboard' ? 'max-w-5xl' : 'max-w-md';
  const tabAktif = TAB.find((t) => t.nama === halaman);
  const adaBaru = obrolan.belumDibaca;

  return (
    <>
      {/* Desktop: menu samping */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col bg-daun-tua text-white lg:flex">
        <div className="flex items-center gap-3 px-5 pt-7 pb-8">
          <img
            src="/logo.webp"
            width="44"
            height="44"
            alt="Logo Pisang Keju Kaisar"
            className="h-11 w-11 shrink-0 rounded-full border-2 border-pisang bg-pisang"
          />
          <div className="min-w-0">
            <p className="font-display text-[19px] leading-tight text-pisang">
              Pisang Keju Kaisar
            </p>
            <p className="text-[13px] font-medium text-pisang-muda/70">
              Pembukuan harian
            </p>
          </div>
        </div>

        <nav aria-label="Halaman" className="flex-1 space-y-1 px-3">
          {TAB.map(({ nama, label, Ikon }) => {
            const aktif = halaman === nama;
            return (
              <button
                key={nama}
                type="button"
                aria-current={aktif ? 'page' : undefined}
                onClick={() => pindah(nama)}
                className={`relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 text-[15px] font-bold transition-colors ${
                  aktif
                    ? 'bg-pisang text-tinta'
                    : 'text-pisang-muda/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Ikon className="h-5 w-5 shrink-0" />
                {label}
                {nama === 'chatbot' && adaBaru && !aktif && <TitikBaru />}
              </button>
            );
          })}
        </nav>

        <div className="m-3 rounded-xl bg-white/[0.07] px-4 py-3">
          <p className="text-xs font-semibold text-pisang-muda/60">Hari ini</p>
          <p className="mt-0.5 text-sm font-bold text-white">{HARI_INI}</p>
        </div>
      </aside>

      <div className="lg:pl-56">
        {/* HP: papan nama di atas */}
        <header className="kepala px-4 pt-6 pb-9 lg:hidden">
          <div className={`mx-auto flex ${lebar} items-center gap-4`}>
            <img
              src="/logo.webp"
              width="64"
              height="64"
              alt="Logo Pisang Keju Kaisar"
              className="logo-bulat h-16 w-16 shrink-0"
            />
            <div>
              <h1 className="font-display text-[30px] leading-none text-pisang">
                Pisang Keju Kaisar
              </h1>
              <p className="mt-1.5 text-[15px] font-medium text-pisang-muda">
                Pembukuan harian
              </p>
            </div>
          </div>
        </header>

        <main
          className={`mx-auto ${lebar} px-4 pt-9 pb-36 lg:max-w-7xl lg:px-6 lg:pt-10 lg:pb-16 xl:px-10`}
        >
          {tabAktif.judul && (
            <div className="mb-8 hidden lg:block">
              <h1 className="font-display text-[32px] leading-none">
                {tabAktif.judul}
              </h1>
              <p className="mt-2 text-[15px] text-redup">{tabAktif.ket}</p>
            </div>
          )}

          {halaman === 'catat' && (
            <Catat keranjang={keranjang} setKeranjang={setKeranjang} />
          )}
          {halaman === 'tutup' && (
            <TutupHari onLihatRiwayat={() => pindah('catat')} />
          )}
          {halaman === 'dashboard' && <Dashboard />}
          {halaman === 'chatbot' && <Chatbot obrolan={obrolan} kirim={kirim} />}
        </main>
      </div>

      {/* HP: menu bawah */}
      <nav
        aria-label="Halaman"
        className="fixed inset-x-0 bottom-0 z-10 bg-[linear-gradient(to_top,var(--color-latar)_60%,transparent)] px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="mx-auto flex max-w-md gap-1.5 rounded-[28px] border-2 border-daun-tua bg-daun p-1.5 shadow-[0_6px_0_var(--color-daun-tua),0_20px_30px_-10px_rgba(20,52,30,0.7)]">
          {TAB.map(({ nama, label, Ikon }) => {
            const aktif = halaman === nama;
            return (
              <button
                key={nama}
                type="button"
                aria-current={aktif ? 'page' : undefined}
                onClick={() => pindah(nama)}
                className={`relative flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] text-[13px] font-bold transition-colors ${
                  aktif
                    ? 'bg-pisang text-tinta shadow-[inset_0_2px_0_rgba(255,255,255,0.6),0_2px_0_#b88a12]'
                    : 'text-pisang-muda hover:bg-white/10'
                }`}
              >
                <Ikon className="h-6 w-6" />
                {label}
                {nama === 'chatbot' && adaBaru && !aktif && <TitikBaru />}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
