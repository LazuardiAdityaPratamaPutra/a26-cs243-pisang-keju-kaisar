import { useState } from 'react';
import Catat from './pages/Catat';
import TutupHari from './pages/TutupHari';
import { IkonCatat, IkonStruk } from './components/Ikon';

const TAB = [
  { nama: 'catat', label: 'Catat', Ikon: IkonCatat },
  { nama: 'tutup', label: 'Tutup Hari', Ikon: IkonStruk },
];

export default function App() {
  const [halaman, setHalaman] = useState('catat');
  const [keranjang, setKeranjang] = useState([]);
  return (
    <>
      <header className="kepala px-4 pt-6 pb-9">
        <div className="mx-auto flex max-w-md items-center gap-4">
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

      <main className="mx-auto max-w-md px-4 pt-9 pb-36">
        {halaman === 'catat' ? (
          <Catat keranjang={keranjang} setKeranjang={setKeranjang} />
        ) : (
          <TutupHari onLihatRiwayat={() => setHalaman('catat')} />
        )}
      </main>

      <nav
        aria-label="Halaman"
        className="fixed inset-x-0 bottom-0 z-10 bg-[linear-gradient(to_top,var(--color-latar)_60%,transparent)] px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto flex max-w-md gap-1.5 rounded-[28px] border-2 border-daun-tua bg-daun p-1.5 shadow-[0_6px_0_var(--color-daun-tua),0_20px_30px_-10px_rgba(20,52,30,0.7)]">
          {TAB.map(({ nama, label, Ikon }) => {
            const aktif = halaman === nama;
            return (
              <button
                key={nama}
                type="button"
                aria-current={aktif ? 'page' : undefined}
                onClick={() => setHalaman(nama)}
                className={`flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-[22px] text-base font-bold transition-colors ${
                  aktif
                    ? 'bg-pisang text-tinta shadow-[inset_0_2px_0_rgba(255,255,255,0.6),0_2px_0_#b88a12]'
                    : 'text-pisang-muda hover:bg-white/10'
                }`}
              >
                <Ikon className="h-6 w-6" />
                {label}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
