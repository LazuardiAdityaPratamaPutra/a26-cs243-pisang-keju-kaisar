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
import { angka } from '../../format';
import { useDashboard } from '../../hooks/useDashboard';
import KartuGrafik from './KartuGrafik';
import { WARNA } from './warna';

const namaJam = (j) => `${String(j).padStart(2, '0')}.00`;

export default function JamRamai({ dari, sampai }) {
  const hasil = useDashboard('jam-ramai', { dari, sampai });
  return (
    <KartuGrafik
      judul="Jam ramai"
      satuan="Rata-rata transaksi per jam, per hari lengkap"
      hasil={hasil}
    >
      {(baris) => {
        const puncak = Math.max(...baris.map((b) => b.transaksi_per_hari));
        return (
          <>
            <div className="h-60">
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
                    dataKey="jam"
                    tickFormatter={namaJam}
                    tick={{ fontSize: 12, fill: WARNA.redup }}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: WARNA.redup }}
                    width={32}
                  />
                  <Tooltip
                    formatter={(v) => [`${angka(v, 2)} transaksi`, 'Rata-rata']}
                    labelFormatter={namaJam}
                    cursor={{ fill: 'rgba(252,216,95,0.25)' }}
                  />
                  <Bar
                    dataKey="transaksi_per_hari"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  >
                    {baris.map((b) => (
                      <Cell
                        key={b.jam}
                        fill={
                          b.transaksi_per_hari === puncak
                            ? WARNA.madu
                            : WARNA.daunMuda
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-[13px] text-redup">
              Paling ramai pukul{' '}
              {namaJam(baris.find((b) => b.transaksi_per_hari === puncak).jam)}.
            </p>
          </>
        );
      }}
    </KartuGrafik>
  );
}
