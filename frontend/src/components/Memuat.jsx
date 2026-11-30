import { IkonPutar } from './Ikon';

export default function Memuat() {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 py-16 text-center text-redup"
    >
      <IkonPutar className="h-9 w-9 animate-spin text-daun motion-reduce:animate-none" />
      <p className="max-w-[17rem] text-[15px] font-semibold">
        Memuat... (jika lama, server sedang bangun, tunggu sebentar)
      </p>
    </div>
  );
}
