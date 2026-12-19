import { IkonPeringatan } from '../Ikon';
import { KerangkaGrafik } from '../Kerangka';

export default function KartuGrafik({
  judul,
  satuan,
  aksi,
  hasil,
  tinggi = 'min-h-64',
  bentuk = 'batang',
  children,
}) {
  return (
    <section className="nampan min-w-0 p-4">
      <header className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl leading-tight">{judul}</h2>
          {satuan && <p className="text-[13px] text-redup">{satuan}</p>}
        </div>
        {aksi}
      </header>

      <div className={tinggi}>
        {hasil.status === 'memuat' && <KerangkaGrafik bentuk={bentuk} />}

        {hasil.status === 'gagal' && (
          <div
            role="alert"
            className="flex h-full min-h-64 flex-col items-center justify-center gap-3 text-center"
          >
            <IkonPeringatan className="h-9 w-9 text-merah" />
            <p className="max-w-xs text-sm font-semibold text-merah">
              {hasil.pesan}
            </p>
            <button
              type="button"
              onClick={hasil.ulangi}
              className="tombol-kecil"
            >
              Coba lagi
            </button>
          </div>
        )}

        {hasil.status === 'kosong' && (
          <div
            role="status"
            className="flex h-full min-h-64 items-center justify-center text-center"
          >
            <p className="max-w-xs text-sm font-semibold text-redup">
              {hasil.pesan}
            </p>
          </div>
        )}

        {hasil.status === 'siap' && children(hasil.data)}
      </div>
    </section>
  );
}
