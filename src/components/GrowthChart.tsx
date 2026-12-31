import type { GrafikBbu, GrafikIndikator, TitikGrafik } from '../core/types'
import { formatTanggalPanjang } from '../core/format'

interface Props {
  grafik: GrafikBbu | GrafikIndikator
  compact?: boolean
}

// Warna titik mengikuti status z-score: normal (biru), -2 SD (kuning), -3 SD (merah).
function warnaTitik(status: string) {
  if (status === 'danger') return 'var(--chart-sd3)'
  if (status === 'warn') return 'var(--chart-sd2)'
  return 'var(--chart-child)'
}

// Nilai asli sebuah titik (BB/U memakai beratKg, indikator lain memakai "nilai").
function nilaiTitik(p: TitikGrafik): number {
  return 'nilai' in p && typeof p.nilai === 'number' ? p.nilai : (p as { beratKg?: number }).beratKg ?? 0
}

// Grafik pertumbuhan (BB/U, TB/U, BB/TB) dari backend.
// Garis median, ±2 SD, ±3 SD, dan titik data anak sudah dalam koordinat SVG.
// Semua seri memakai viewBox 0 0 326 176. "Zona normal" (antara -2 SD dan +2 SD) diberi warna samar.
export function GrowthChart({ grafik, compact = false }: Props) {
  const { seri, titik } = grafik
  const xMin = 'xMin' in grafik && typeof grafik.xMin === 'number' ? grafik.xMin : 0
  const xTicks = ('xTicks' in grafik && grafik.xTicks) || [0, 6, 12, 18, 24]
  const yTicks = ('yTicks' in grafik && grafik.yTicks) || [0, 3, 6, 9, 12, 15, 18]
  const xLabel = ('xLabel' in grafik && grafik.xLabel) || 'umur (bulan)'
  const yOf = (nilai: number) => 138 - (nilai / grafik.yMaks) * 130
  const xOf = (nilai: number) => 32 + ((nilai - xMin) / (grafik.xMaks - xMin)) * 284
  const line = (pts: [number, number][]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ')
  // Poligon zona normal: garis +2 SD lalu -2 SD dibalik.
  const zona = [...seri.plus2, ...[...seri.minus2].reverse()]
  const terakhir = titik.length ? titik[titik.length - 1] : null

  return (
    <div>
      <svg
        className="chart"
        viewBox="0 0 326 176"
        role="img"
        aria-label={`Grafik ${grafik.label}. ${titik.length} titik data anak${terakhir ? `, terakhir ${formatTanggalPanjang(terakhir.tanggalUkur)} bernilai ${nilaiTitik(terakhir).toLocaleString('id-ID')} ${grafik.satuan}` : ''}.`}
      >
        {/* zona normal (-2 SD s.d. +2 SD) */}
        <polygon points={line(zona)} fill="var(--chart-band)" stroke="none" />

        {yTicks.map((v) => (
          <g key={v}>
            <line x1="32" x2="316" y1={yOf(v)} y2={yOf(v)} stroke="var(--chart-grid)" strokeWidth="1" strokeDasharray="2 4" />
            <text x="26" y={yOf(v) + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="var(--text-muted)">
              {v}
            </text>
          </g>
        ))}
        {xTicks.map((m) => (
          <text key={m} x={xOf(m)} y="158" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-muted)">
            {m}
          </text>
        ))}
        <text x="32" y="172" textAnchor="start" fontSize="11" fontWeight="600" fill="var(--text-muted)">
          {xLabel}
        </text>
        <text x="316" y="172" textAnchor="end" fontSize="11" fontWeight="600" fill="var(--text-muted)">
          {grafik.satuan}
        </text>

        <polyline points={line(seri.plus3)} fill="none" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={line(seri.minus3)} fill="none" stroke="var(--chart-sd3)" strokeWidth="1.5" strokeDasharray="2 3" />
        <polyline points={line(seri.plus2)} fill="none" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
        <polyline points={line(seri.minus2)} fill="none" stroke="var(--chart-sd2)" strokeWidth="1.5" strokeDasharray="6 4" />
        <polyline points={line(seri.median)} fill="none" stroke="var(--chart-median)" strokeWidth="2" strokeLinecap="round" />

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
        {titik.map((p, i) => {
          const warna = warnaTitik(p.status)
          const palingAkhir = p === terakhir
          return (
            <g key={i}>
              <title>{`${formatTanggalPanjang(p.tanggalUkur)} · ${p.usiaBulan !== null ? `umur ${p.usiaBulan.toLocaleString('id-ID')} bulan · ` : ''}${nilaiTitik(p).toLocaleString('id-ID')} ${grafik.satuan} · ${p.zTeks}`}</title>
              {palingAkhir ? <circle cx={p.x} cy={p.y} r="8" fill={warna} fillOpacity="0.2" stroke="none" /> : null}
              <circle cx={p.x} cy={p.y} r="4.5" fill={warna} stroke="var(--surface)" strokeWidth="1.5" />
            </g>
          )
        })}
      </svg>

      {!compact ? (
        <>
          <div className="chart-legend" style={{ marginTop: 10 }}>
            <span>
              <svg width="14" height="12" aria-hidden="true">
                <circle cx="7" cy="6" r="4.5" fill="var(--chart-child)" stroke="var(--surface)" strokeWidth="1.5" />
              </svg>
              Normal
            </span>
            <span>
              <svg width="14" height="12" aria-hidden="true">
                <circle cx="7" cy="6" r="4.5" fill="var(--chart-sd2)" stroke="var(--surface)" strokeWidth="1.5" />
              </svg>
              -3 s.d. -2 SD
            </span>
            <span>
              <svg width="14" height="12" aria-hidden="true">
                <circle cx="7" cy="6" r="4.5" fill="var(--chart-sd3)" stroke="var(--surface)" strokeWidth="1.5" />
              </svg>
              &lt; -3 SD
            </span>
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
          </div>
          {terakhir ? (
            <p className="sub" style={{ marginTop: 8 }}>
              Titik terakhir: {terakhir.usiaBulan !== null ? `umur ${terakhir.usiaBulan.toLocaleString('id-ID')} bulan, ` : ''}
              {nilaiTitik(terakhir).toLocaleString('id-ID')} {grafik.satuan} · {formatTanggalPanjang(terakhir.tanggalUkur)} · {terakhir.zTeks}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
