import { useEffect, useRef, useState } from 'react';
import { IkonKirim } from '../components/Ikon';

const CEPAT = [
  { label: 'Jam ramai?', tanya: 'Jam berapa penjualan paling ramai?' },
  { label: 'Topping?', tanya: 'Topping apa yang paling sering dipilih?' },
  {
    label: 'Tren minggu ini',
    tanya: 'Bagaimana tren penjualan mingguan pada beberapa minggu terakhir?',
  },
  { label: 'Prediksi omzet', tanya: 'Berapa prediksi omzet 7 hari ke depan?' },
];

function rapikan(teks) {
  return String(teks ?? '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .trim();
}

function Gelembung({ pesan }) {
  if (pesan.peran === 'saya') {
    return (
      <div className="muncul flex justify-end">
        <p className="max-w-[85%] lg:max-w-[75%] rounded-2xl border-2 border-daun-tua bg-daun px-4 py-2.5 text-[15px] font-medium whitespace-pre-wrap text-white shadow-[0_3px_0_var(--color-daun-tua)] lg:border-daun lg:shadow-none">
          {pesan.teks}
        </p>
      </div>
    );
  }

  if (pesan.peran === 'galat') {
    return (
      <div className="muncul flex">
        <p
          role="alert"
          className="max-w-[85%] lg:max-w-[75%] rounded-2xl border-2 border-merah bg-[#fde8e5] px-4 py-2.5 text-[15px] font-semibold text-[#7f1d16] lg:border"
        >
          {pesan.teks}
        </p>
      </div>
    );
  }

  return (
    <div className="muncul flex">
      <div className="max-w-[85%] lg:max-w-[75%] rounded-2xl border-2 border-tepi bg-white px-4 py-2.5 text-[15px] shadow-[0_3px_0_var(--color-tepi)] lg:border lg:border-[#e1d9b8] lg:shadow-none">
        <p className="flex items-start gap-2 whitespace-pre-wrap">
          {pesan.id === 'sapa' && (
            <span
              aria-hidden="true"
              className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-daun bg-pisang"
            />
          )}
          <span>{rapikan(pesan.teks)}</span>
        </p>
      </div>
    </div>
  );
}

function Mengetik() {
  return (
    <div className="muncul flex" role="status" aria-label="Menunggu jawaban">
      <div className="flex gap-1.5 rounded-2xl border-2 border-tepi bg-white px-4 py-3.5 shadow-[0_3px_0_var(--color-tepi)] lg:border lg:border-[#e1d9b8] lg:shadow-none">
        {[0, 150, 300].map((tunda) => (
          <span
            key={tunda}
            style={{ animationDelay: `${tunda}ms` }}
            className="h-2.5 w-2.5 animate-bounce rounded-full bg-daun-muda motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}

const CONTOH = [
  'Jam berapa penjualan paling ramai?',
  'Topping apa yang paling sering dipilih?',
  'Menu apa yang paling sedikit terjual?',
  'Bagaimana tren penjualan mingguan pada beberapa minggu terakhir?',
  'Apakah hujan mempengaruhi penjualan?',
  'Hari apa saja ada selisih uang kas?',
  'Berapa prediksi omzet 7 hari ke depan?',
];

export default function Chatbot({ obrolan, kirim }) {
  const [teks, setTeks] = useState('');
  const dasar = useRef(null);
  const { pesan, memuat } = obrolan;

  useEffect(() => {
    const el = dasar.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [pesan.length, memuat]);

  function kirimForm(e) {
    e.preventDefault();
    if (!teks.trim() || memuat) return;
    kirim(teks);
    setTeks('');
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-[28px] leading-none lg:text-[32px]">
          Tanya Kaisar
        </h2>
        <span className="rounded-full border-2 border-madu bg-[#fff0cf] px-3 py-1 text-sm font-bold text-[#6b4300] lg:border">
          Data contoh
        </span>
      </div>

      <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-8 lg:space-y-0 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <section className="nampan p-3 lg:p-2">
            <div
              ref={dasar}
              aria-live="polite"
              className="h-[46dvh] min-h-[280px] space-y-3 overflow-y-auto p-1 lg:h-[calc(100dvh-21rem)] lg:min-h-[360px] lg:space-y-4 lg:p-4"
            >
              {pesan.map((p) => (
                <Gelembung key={p.id} pesan={p} />
              ))}
              {memuat && <Mengetik />}
            </div>
          </section>

          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pt-1 pb-2 lg:hidden">
            {CEPAT.map(({ label, tanya }) => (
              <button
                key={label}
                type="button"
                disabled={memuat}
                onClick={() => kirim(tanya)}
                className="chip min-h-[38px] shrink-0 px-3.5 text-sm whitespace-nowrap"
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={kirimForm} className="flex gap-2.5">
            <input
              type="text"
              value={teks}
              onChange={(e) => setTeks(e.target.value)}
              maxLength={500}
              placeholder="Ketik pertanyaan..."
              aria-label="Pertanyaan untuk chatbot"
              className="h-14 min-w-0 flex-1 rounded-2xl border-2 border-tepi bg-white px-4 text-base font-medium shadow-[0_3px_0_var(--color-tepi)] placeholder:text-redup/70 lg:rounded-xl lg:border lg:border-[#d9d0a8] lg:shadow-none"
            />
            <button
              type="submit"
              disabled={memuat || !teks.trim()}
              aria-label="Kirim pertanyaan"
              className="tombol-utama grid w-14 shrink-0 place-items-center px-0"
            >
              <IkonKirim className="h-6 w-6" />
            </button>
          </form>
        </div>

        <aside
          aria-labelledby="judul-contoh"
          className="panel-desktop hidden lg:sticky lg:top-8 lg:block"
        >
          <h2 id="judul-contoh" className="text-base font-bold">
            Coba tanyakan
          </h2>
          <ul className="mt-3 space-y-2">
            {CONTOH.map((q) => (
              <li key={q}>
                <button
                  type="button"
                  disabled={memuat}
                  onClick={() => kirim(q)}
                  className="w-full rounded-xl border border-[#e1d9b8] px-3.5 py-2.5 text-left text-[14px] leading-snug font-semibold transition-colors hover:border-daun-muda hover:bg-[#fcfbf2] disabled:opacity-50"
                >
                  {q}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-[#ece6cc] pt-4 text-[13px] leading-relaxed text-redup">
            Jawaban dihitung dari data penjualan di database. Prediksi omzet
            hanyalah perkiraan dan bisa meleset.
          </p>
        </aside>
      </div>
    </div>
  );
}
