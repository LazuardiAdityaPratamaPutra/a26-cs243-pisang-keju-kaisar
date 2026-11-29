import { useState } from 'react';
import Catat from './pages/Catat';
import TutupHari from './pages/TutupHari';

export default function App() {
  const [halaman, setHalaman] = useState('catat');

  const tab = (nama, label) => (
    <button
      type="button"
      onClick={() => setHalaman(nama)}
      className={`flex-1 rounded-lg p-3 font-semibold ${
        halaman === nama ? 'bg-amber-500 text-white' : 'border bg-white'
      }`}
    >
      {label}
    </button>
  );

  return (
    <main className="mx-auto max-w-md space-y-6 p-4">
      <h1 className="text-xl font-bold">Pisang Keju Kaisar</h1>
      <nav className="flex gap-2">
        {tab('catat', 'Catat')}
        {tab('tutup', 'Tutup Hari')}
      </nav>
      {halaman === 'catat' ? (
        <Catat />
      ) : (
        <TutupHari onLihatRiwayat={() => setHalaman('catat')} />
      )}
    </main>
  );
}
