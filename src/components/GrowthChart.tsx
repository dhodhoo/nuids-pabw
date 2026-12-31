import type { GrafikBbu, GrafikIndikator } from '../core/types'

interface Props {
  grafik: GrafikBbu | GrafikIndikator
  compact?: boolean
}

// Grafik pertumbuhan (BB/U, TB/U, BB/TB) dari backend.
// Garis median, ±2 SD, ±3 SD, dan titik data anak sudah dalam koordinat SVG.
// Semua seri memakai viewBox 0 0 326 176.
export function GrowthChart({ grafik, compact = false }: Props) {
  const { seri, titik } = grafik
  const xMin = 'xMin' in grafik && typeof grafik.xMin === 'number' ? grafik.xMin : 0
  const xTicks = ('xTicks' in grafik && grafik.xTicks) || [0, 6, 12, 18, 24]
  const yTicks = ('yTicks' in grafik && grafik.yTicks) || [0, 3, 6, 9, 12, 15, 18]
  const xLabel = ('xLabel' in grafik && grafik.xLabel) || 'umur (bulan)'
  const line = (pts: [number, number][]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ')
  const yOf = (nilai: number) => 138 - (nilai / grafik.yMaks) * 130
  const xOf = (nilai: number) => 32 + ((nilai - xMin) / (grafik.xMaks - xMin)) * 284

  return (
    <div>
      <svg
        className="chart"
        viewBox="0 0 326 176"
        role="img"
        aria-label={`Grafik ${grafik.label}`}
      >
        {yTicks.map((v) => (
          <g key={v}>
            <line x1="32" x2="316" y1={yOf(v)} y2={yOf(v)} stroke="var(--border)" strokeWidth="1" />
            <text x="26" y={yOf(v) + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
              {v}
            </text>
          </g>
        ))}
        {xTicks.map((m) => (
          <text key={m} x={xOf(m)} y="158" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
            {m}
          </text>
        ))}
        <text x="316" y="172" textAnchor="end" fontSize="11" fill="var(--text-muted)">
          {xLabel}
        </text>

        <polyline points={line(seri.plus3)} fill="none" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={line(seri.minus3)} fill="none" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={line(seri.plus2)} fill="none" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
        <polyline points={line(seri.minus2)} fill="none" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
        <polyline points={line(seri.median)} fill="none" stroke="var(--chart-median)" strokeWidth="2" />

        {titik.length > 1 ? (
          <polyline
            points={titik.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="var(--chart-child)"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : null}
        {titik.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--chart-child)" stroke="var(--surface)" strokeWidth="1.5" />
        ))}
      </svg>

      {!compact ? (
        <>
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
          {titik.length > 0 ? (
            <p className="sub" style={{ marginTop: 8 }}>
              Titik terakhir: {titik[titik.length - 1].usiaBulan !== null ? `umur ${titik[titik.length - 1].usiaBulan?.toLocaleString('id-ID')} bulan, ` : ''}
              {('nilai' in titik[titik.length - 1] ? (titik[titik.length - 1] as { nilai: number }).nilai : (titik[titik.length - 1] as { beratKg: number }).beratKg).toLocaleString('id-ID')} {grafik.satuan}.
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
