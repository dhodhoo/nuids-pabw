import { refAt, referenceTable } from '../lib/reference'
import { formatDecimal } from '../lib/format'

interface Props {
  sex: 'L' | 'P'
  ageMonths: number
  points: { age: number; weight: number }[]
  maxAge?: number
  maxWeight?: number
}

const W = 326
const H = 176
const PAD = { left: 32, right: 10, top: 10, bottom: 34 }

/** Grafik pertumbuhan BB/U: median, ±2 SD (putus 6-4), ±3 SD (putus 2-3), titik anak. */
export function GrowthChart({ sex, ageMonths, points, maxAge, maxWeight }: Props) {
  const table = referenceTable('wfa', sex)

  // Tentukan batas sumbu X (umur) dan sumbu Y (berat).
  const ageMax = maxAge ?? Math.max(24, Math.ceil((ageMonths + 3) / 6) * 6)
  const wMax = maxWeight ?? Math.max(16, Math.ceil((Math.max(...points.map((p) => p.weight), 12) + 2) / 4) * 4)

  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const X = (age: number) => PAD.left + (age / ageMax) * plotW
  const Y = (w: number) => PAD.top + plotH - (w / wMax) * plotH

  // Ubah garis (median / ±2 SD / ±3 SD) menjadi kumpulan titik "x,y" untuk SVG polyline.
  function buildLine(mult: number): string {
    const parts: string[] = []
    for (let m = 0; m <= ageMax; m += 1) {
      const r = refAt(table, m)
      parts.push(`${X(m).toFixed(1)},${Y(r.median + mult * r.sd).toFixed(1)}`)
    }
    return parts.join(' ')
  }

  const lines = {
    median: buildLine(0),
    plus2: buildLine(2),
    minus2: buildLine(-2),
    plus3: buildLine(3),
    minus3: buildLine(-3),
  }

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(wMax * f))
  const ageTicks: number[] = []
  const step = ageMax <= 12 ? 3 : ageMax <= 24 ? 6 : 12
  for (let m = 0; m <= ageMax; m += step) ageTicks.push(m)

  return (
    <div>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grafik berat badan menurut umur">
        {ticks.map((w) => (
          <g key={w}>
            <line x1={PAD.left} x2={W - PAD.right} y1={Y(w)} y2={Y(w)} stroke="var(--border)" strokeWidth="1" />
            <text x={PAD.left - 6} y={Y(w) + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
              {w}
            </text>
          </g>
        ))}
        {ageTicks.map((m) => (
          <text key={m} x={X(m)} y={H - 18} textAnchor="middle" fontSize="11" fill="var(--text-muted)">
            {m}
          </text>
        ))}
        <text x={W - PAD.right} y={H - 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
          umur (bulan)
        </text>

        <polyline points={lines.plus3} fill="none" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={lines.minus3} fill="none" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={lines.plus2} fill="none" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
        <polyline points={lines.minus2} fill="none" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
        <polyline points={lines.median} fill="none" stroke="var(--chart-median)" strokeWidth="2" />

        {points.length > 1 ? (
          <polyline
            points={points.map((p) => `${X(p.age).toFixed(1)},${Y(p.weight).toFixed(1)}`).join(' ')}
            fill="none"
            stroke="var(--chart-child)"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={X(p.age)}
            cy={Y(p.weight)}
            r="4"
            fill="var(--chart-child)"
            stroke="var(--surface)"
            strokeWidth="1.5"
          />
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
        Titik terakhir: umur {ageMonths} bulan, {formatDecimal(points[points.length - 1]?.weight ?? 0)} kg.
      </p>
    </div>
  )
}
