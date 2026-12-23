// Grafik pertumbuhan BB/U (statis, koordinat sudah dihitung di data.ts).
// Garis median, ±2 SD (putus 6-4), ±3 SD (putus 2-3), dan titik data anak.
// Semua koordinat berupa teks statis; tidak ada perhitungan di komponen ini.

const LINES = {
  L: {
    median: '32.0,114.8 55.7,95.8 79.3,84.2 103.0,76.8 126.7,71.0 150.3,66.1 174.0,62.8 197.7,59.0 221.3,55.4 245.0,52.1 268.7,48.8 292.3,45.2 316.0,41.4',
    plus2: '32.0,107.3 55.7,85.1 79.3,71.4 103.0,62.6 126.7,55.9 150.3,49.9 174.0,45.5 197.7,40.9 221.3,36.6 245.0,32.6 268.7,28.9 292.3,24.7 316.0,20.2',
    minus2: '32.0,122.2 55.7,106.5 79.3,97.1 103.0,91.0 126.7,86.2 150.3,82.3 174.0,80.1 197.7,77.0 221.3,74.2 245.0,71.5 268.7,68.7 292.3,65.7 316.0,62.5',
    plus3: '32.0,103.6 55.7,79.7 79.3,64.9 103.0,55.5 126.7,48.3 150.3,41.8 174.0,36.8 197.7,31.8 221.3,27.2 245.0,22.9 268.7,18.9 292.3,14.5 316.0,9.7',
    minus3: '32.0,125.9 55.7,111.9 79.3,103.6 103.0,98.1 126.7,93.8 150.3,90.4 174.0,88.8 197.7,86.1 221.3,83.6 245.0,81.3 268.7,78.6 292.3,75.9 316.0,73.0',
  },
  P: {
    median: '32.0,115.6 55.7,99.9 79.3,89.2 103.0,81.8 126.7,76.8 150.3,71.9 174.0,68.6 197.7,64.7 221.3,61.2 245.0,57.9 268.7,54.0 292.3,50.4 316.0,47.1',
    plus2: '32.0,108.7 55.7,90.4 79.3,77.6 103.0,68.9 126.7,63.0 150.3,57.0 174.0,52.4 197.7,47.7 221.3,43.3 245.0,39.2 268.7,34.6 292.3,30.2 316.0,26.0',
    minus2: '32.0,122.5 55.7,109.5 79.3,100.8 103.0,94.6 126.7,90.7 150.3,86.7 174.0,84.7 197.7,81.8 221.3,79.0 245.0,76.5 268.7,73.4 292.3,70.7 316.0,68.2',
    plus3: '32.0,105.2 55.7,85.6 79.3,71.9 103.0,62.5 126.7,56.0 150.3,49.6 174.0,44.3 197.7,39.1 221.3,34.3 245.0,29.9 268.7,24.9 292.3,20.1 316.0,15.4',
    minus3: '32.0,126.0 55.7,114.3 79.3,106.5 103.0,101.1 126.7,97.6 150.3,94.2 174.0,92.8 197.7,90.3 221.3,88.0 245.0,85.8 268.7,83.1 292.3,80.8 316.0,78.8',
  },
}

const WEIGHT_TICKS = [0, 4, 8, 12, 16] // sumbu Y (kg)
const AGE_TICKS = [0, 6, 12, 18, 24] // sumbu X (bulan)

interface Props {
  sex: 'L' | 'P'
  points: { x: number; y: number }[]
  lastAge: string // contoh: "8 bulan"
  lastWeight: string // contoh: "6,0 kg"
}

export function GrowthChart({ sex, points, lastAge, lastWeight }: Props) {
  const lines = LINES[sex]
  const titik = points.map((p) => p.x + ',' + p.y).join(' ')

  return (
    <div>
      <svg className="chart" viewBox="0 0 326 176" role="img" aria-label="Grafik berat badan menurut umur">
        {/* garis bantu + angka sumbu Y */}
        {WEIGHT_TICKS.map((w) => (
          <g key={w}>
            <line x1="32" x2="316" y1={138 - w * 8.25} y2={138 - w * 8.25} stroke="var(--border)" strokeWidth="1" />
            <text x="26" y={142 - w * 8.25} textAnchor="end" fontSize="11" fill="var(--text-muted)">
              {w}
            </text>
          </g>
        ))}

        {/* angka sumbu X */}
        {AGE_TICKS.map((m) => (
          <text key={m} x={32 + (m / 24) * 284} y="158" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
            {m}
          </text>
        ))}
        <text x="316" y="172" textAnchor="end" fontSize="11" fill="var(--text-muted)">
          umur (bulan)
        </text>

        {/* garis rujukan */}
        <polyline points={lines.plus3} fill="none" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={lines.minus3} fill="none" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={lines.plus2} fill="none" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
        <polyline points={lines.minus2} fill="none" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
        <polyline points={lines.median} fill="none" stroke="var(--chart-median)" strokeWidth="2" />

        {/* garis + titik data anak */}
        {points.length > 1 ? (
          <polyline points={titik} fill="none" stroke="var(--chart-child)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        ) : null}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--chart-child)" stroke="var(--surface)" strokeWidth="1.5" />
        ))}
      </svg>

      <div className="chart-legend" style={{ marginTop: 8 }}>
        <span>
          <svg width="20" height="4" aria-hidden="true">
            <line x1="0" y1="2" x2="20" y2="2" stroke="var(--chart-median)" strokeWidth="2" />
          </svg>
          Median
        </span>
        <span>
          <svg width="20" height="4" aria-hidden="true">
            <line x1="0" y1="2" x2="20" y2="2" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
          </svg>
          ±2 SD
        </span>
        <span>
          <svg width="20" height="4" aria-hidden="true">
            <line x1="0" y1="2" x2="20" y2="2" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
          </svg>
          ±3 SD
        </span>
        <span>
          <svg width="20" height="8" aria-hidden="true">
            <circle cx="10" cy="4" r="4" fill="var(--chart-child)" />
          </svg>
          Data anak
        </span>
      </div>
      <p className="sub" style={{ marginTop: 8 }}>
        Titik terakhir: umur {lastAge}, {lastWeight}.
      </p>
    </div>
  )
}
