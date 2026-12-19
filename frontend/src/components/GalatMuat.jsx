import { IkonPeringatan } from './Ikon';

export default function GalatMuat({ pesan, onCoba }) {
  return (
    <div className="nampan space-y-4 p-6 text-center">
      <IkonPeringatan className="mx-auto h-10 w-10 text-merah" />
      <p className="font-semibold text-merah">{pesan}</p>
      <button type="button" onClick={onCoba} className="tombol-kecil">
        Coba lagi
      </button>
    </div>
  );
}
