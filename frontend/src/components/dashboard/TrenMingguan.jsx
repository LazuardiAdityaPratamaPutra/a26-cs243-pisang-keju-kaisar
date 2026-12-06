import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { rupiah } from '../../api';
import { rupiahSingkat, tanggalPendek, tanggalSingkat } from '../../format';
import { useDashboard } from '../../hooks/useDashboard';
import KartuGrafik from './KartuGrafik';
import { WARNA } from './warna';

// Prioritas warna: minggu bermasalah > libur kuliah > normal
function warnaMinggu(m) {
  if (m.bermasalah) return WARNA.madu;
  if (m.libur_kuliah) return WARNA.lebih;
  return WARNA.daunMuda;
}

function TooltipMinggu({ active, payload }) {
  if (!active || !payload?.length) return null;
  const m = payload[0].payload;
  return (
    <div className="rounded-xl border-2 border-daun bg-white p-2.5 text-[13px] shadow-md">
      <p className="font-bold">Minggu {tanggalSingkat(m.minggu)}</p>
      <p>Omzet: {rupiah(m.omzet)}</p>
      <p>{m.porsi} porsi</p>
      {m.bermasalah && (
        <p className="font-semibold text-madu">Ada hari tidak lengkap</p>
      )}
      {m.libur_kuliah && (
        <p className="font-semibold text-lebih">Ada libur kuliah</p>
      )}
    </div>
  );
}

export default function TrenMingguan({ dari, sampai }) {
  const hasil = useDashboard('tren-mingguan', { dari, sampai });
  return (
    <KartuGrafik
      judul="Omzet mingguan"
      satuan="Rupiah per minggu. Hanya minggu penuh Senin sampai Minggu."
      hasil={hasil}
    >
      {(baris) => (
        <>
          {/* Banyak batang: grafik boleh digeser ke samping di layar HP */}
          <div className="overflow-x-auto">
            <div
              className="h-64"
              style={{ minWidth: Math.max(baris.length * 36, 300) }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={baris}
                  margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                >
                  <CartesianGrid
                    stroke={WARNA.tepi}
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="minggu"
                    tickFormatter={tanggalPendek}
                    tick={{ fontSize: 12, fill: WARNA.redup }}
                    minTickGap={12}
                  />
                  <YAxis
                    tickFormatter={rupiahSingkat}
                    tick={{ fontSize: 12, fill: WARNA.redup }}
                    width={56}
                  />
                  <Tooltip
                    content={<TooltipMinggu />}
                    cursor={{ fill: 'rgba(252,216,95,0.25)' }}
                  />
                  <Bar
                    dataKey="omzet"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  >
                    {baris.map((m) => (
                      <Cell key={m.minggu} fill={warnaMinggu(m)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-redup">
            {[
              ['Minggu normal', WARNA.daunMuda],
              ['Ada hari tidak lengkap', WARNA.madu],
              ['Libur kuliah', WARNA.lebih],
            ].map(([label, warna]) => (
              <li key={label} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ background: warna }}
                />
                {label}
              </li>
            ))}
          </ul>
        </>
      )}
    </KartuGrafik>
  );
}
