import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { rupiah } from '../../api';
import { rupiahSingkat, tanggalPendek, tanggalSingkat } from '../../format';
import { useDashboard } from '../../hooks/useDashboard';
import KartuGrafik from './KartuGrafik';
import { STATUS_HARI, WARNA } from './warna';

function siapkan(baris) {
  return baris.map((r, i) => {
    const lengkap = r.status_hari === 'lengkap';
    const jendela = baris
      .slice(Math.max(0, i - 6), i + 1)
      .filter((x) => x.status_hari === 'lengkap');
    const rata7 = jendela.length
      ? Math.round(jendela.reduce((a, x) => a + x.omzet, 0) / jendela.length)
      : null;
    return {
      ...r,
      omzetLengkap: lengkap ? r.omzet : null,
      titikMasalah: lengkap ? null : r.omzet,
      rata7,
    };
  });
}

function TitikMasalah({ cx, cy, payload }) {
  if (cx == null || cy == null || payload.titikMasalah == null) return null;
  const warna = STATUS_HARI[payload.status_hari]?.warna ?? WARNA.abu;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={4.5}
      fill={warna}
      stroke="#ffffff"
      strokeWidth={1.5}
    />
  );
}

function TooltipHarian({ active, payload }) {
  if (!active || !payload?.length) return null;
  const r = payload[0].payload;
  const status = STATUS_HARI[r.status_hari];
  return (
    <div className="rounded-xl border-2 border-daun bg-white p-2.5 text-[13px] shadow-md">
      <p className="font-bold">{tanggalSingkat(r.tanggal)}</p>
      {status ? (
        <p className="font-semibold" style={{ color: status.warna }}>
          {status.label}
        </p>
      ) : (
        <>
          <p>Omzet: {rupiah(r.omzet)}</p>
          <p>
            {r.porsi} porsi, {r.transaksi} transaksi
          </p>
        </>
      )}
      {r.rata7 != null && (
        <p className="text-redup">Rata-rata 7 hari: {rupiah(r.rata7)}</p>
      )}
    </div>
  );
}

function Legenda() {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-redup">
      <li className="flex items-center gap-1.5">
        <span className="h-1 w-5 rounded bg-daun-muda" /> Omzet harian
      </li>
      <li className="flex items-center gap-1.5">
        <span className="h-1 w-5 rounded bg-madu" /> Rata-rata 7 hari
      </li>
      {Object.values(STATUS_HARI).map((s) => (
        <li key={s.label} className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: s.warna }}
          />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

export default function TrenHarian({ dari, sampai }) {
  const hasil = useDashboard('tren-harian', { dari, sampai });
  return (
    <KartuGrafik
      judul="Tren omzet harian"
      satuan="Rupiah per hari. Hari tidak lengkap diberi penanda dan tidak ikut rata-rata."
      hasil={hasil}
    >
      {(baris) => (
        <>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={siapkan(baris)}
                margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
              >
                <CartesianGrid stroke={WARNA.tepi} strokeDasharray="3 3" />
                <XAxis
                  dataKey="tanggal"
                  tickFormatter={tanggalPendek}
                  tick={{ fontSize: 12, fill: WARNA.redup }}
                  minTickGap={36}
                />
                <YAxis
                  tickFormatter={rupiahSingkat}
                  tick={{ fontSize: 12, fill: WARNA.redup }}
                  width={56}
                />
                <Tooltip content={<TooltipHarian />} />
                <Line
                  type="monotone"
                  dataKey="omzetLengkap"
                  stroke={WARNA.daunMuda}
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="rata7"
                  stroke={WARNA.madu}
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
                <Line
                  dataKey="titikMasalah"
                  stroke="none"
                  dot={<TitikMasalah />}
                  activeDot={false}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <Legenda />
        </>
      )}
    </KartuGrafik>
  );
}
