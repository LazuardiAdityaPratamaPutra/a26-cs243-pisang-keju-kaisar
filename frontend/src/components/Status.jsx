import { IkonCek, IkonPeringatan, IkonPutar } from './Ikon';

const kotak = {
  loading: 'border-lebih bg-[#e3f3f7] text-[#0f4c5e]',
  sukses: 'border-daun-muda bg-[#e4f5e9] text-[#14532d]',
  gagal: 'border-merah bg-[#fde8e5] text-[#7f1d16]',
};

export default function Status({ tipe, pesan }) {
  if (tipe === 'idle') return null;

  const ikon =
    tipe === 'loading' ? (
      <IkonPutar className="mt-0.5 h-5 w-5 shrink-0 animate-spin motion-reduce:animate-none" />
    ) : tipe === 'sukses' ? (
      <IkonCek className="mt-0.5 h-5 w-5 shrink-0" />
    ) : (
      <IkonPeringatan className="mt-0.5 h-5 w-5 shrink-0" />
    );

  return (
    <p
      key={`${tipe}-${pesan}`}
      role="status"
      className={`muncul flex items-start gap-3 rounded-2xl border-2 p-3.5 text-[15px] font-semibold shadow-[0_3px_0_rgba(0,0,0,0.08)] lg:rounded-xl lg:border lg:shadow-none ${kotak[tipe]}`}
    >
      {ikon}
      <span>{pesan}</span>
    </p>
  );
}
