import { geserHari } from '../../format';

const PRESET = [
  { label: 'Semua', hari: null },
  { label: '30 hari', hari: 30 },
  { label: '90 hari', hari: 90 },
];

export default function FilterTanggal({ dari, sampai, batas, onUbah, salah }) {
  function pakaiPreset(hari) {
    if (hari === null || !batas) return onUbah('', '');
    onUbah(geserHari(batas, -(hari - 1)), batas);
  }

  const kelasInput =
    'min-h-11 w-full rounded-xl border-2 border-daun bg-white px-3 text-[15px] font-semibold lg:rounded-lg lg:border lg:border-[#d9d0a8]';

  return (
    <section
      aria-label="Filter tanggal"
      className="nampan space-y-3 p-4 lg:flex lg:flex-wrap lg:items-end lg:gap-x-8 lg:gap-y-3 lg:space-y-0 lg:px-5 lg:py-4"
    >
      <div className="grid grid-cols-2 gap-3 sm:max-w-md lg:w-[400px]">
        <label className="block">
          <span className="text-[13px] font-bold text-redup">Dari</span>
          <input
            type="date"
            value={dari}
            max={sampai || undefined}
            onChange={(e) => onUbah(e.target.value, sampai)}
            className={kelasInput}
          />
        </label>
        <label className="block">
          <span className="text-[13px] font-bold text-redup">Sampai</span>
          <input
            type="date"
            value={sampai}
            min={dari || undefined}
            onChange={(e) => onUbah(dari, e.target.value)}
            className={kelasInput}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESET.map(({ label, hari }) => (
          <button
            key={label}
            type="button"
            disabled={hari !== null && !batas}
            onClick={() => pakaiPreset(hari)}
            className="tombol-kecil"
          >
            {label}
          </button>
        ))}
      </div>

      {salah && (
        <p role="alert" className="text-sm font-semibold text-merah lg:w-full">
          Tanggal "Dari" tidak boleh setelah tanggal "Sampai".
        </p>
      )}
    </section>
  );
}
