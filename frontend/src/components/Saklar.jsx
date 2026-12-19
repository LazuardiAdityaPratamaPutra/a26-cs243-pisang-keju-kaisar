export default function Saklar({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-tepi bg-white px-4 py-3">
      <span className="font-semibold">{label}</span>
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden="true"
        className="relative h-8 w-14 shrink-0 rounded-full border-2 border-daun bg-pisang-muda transition-colors peer-checked:bg-daun-muda peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-madu after:absolute after:top-1/2 after:left-0.5 after:h-5 after:w-5 after:-translate-y-1/2 after:rounded-full after:bg-daun after:transition-transform after:content-[''] peer-checked:after:translate-x-7 peer-checked:after:bg-white"
      />
    </label>
  );
}
