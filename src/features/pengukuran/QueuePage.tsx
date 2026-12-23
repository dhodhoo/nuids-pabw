// Halaman "Antrean" untuk Kader:
// menampilkan daftar anak yang belum diukur hari ini, bisa dicari dan difilter.
// Klik kartu anak -> masuk ke langkah 1 pengukuran.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { ChildCard } from '../../components/ChildCard'
import { KaderLayout } from '../../components/KaderLayout'
import { StatusBadge } from '../../components/StatusBadge'
import { children, escalationOf, latestVisit } from '../../data'

const FILTERS = [
  { key: 'semua', label: 'Semua' },
  { key: 'belum', label: 'Belum diukur' },
  { key: 'tindak', label: 'Perlu tindak lanjut' },
]

export function QueuePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('belum')

  // Data anak dari data.ts (statis), lalu disaring sesuai kotak cari & chip filter.
  const keyword = query.trim().toLowerCase()
  const rows = children.filter((child) => {
    const cocokCari = !keyword || child.name.toLowerCase().includes(keyword) || child.nik.includes(keyword)
    if (!cocokCari) return false
    if (filter === 'semua') return true
    if (filter === 'belum') return !child.measuredToday
    return latestVisit(child).alert === 'konsultasi'
  })

  const belum = rows.filter((c) => !c.measuredToday)
  const sudah = rows.filter((c) => c.measuredToday)
  const doneToday = children.filter((c) => c.measuredToday).length

  // Satu kartu anak untuk kedua daftar (Belum diukur dan Sudah diukur hari ini).
  function renderCard(child: (typeof children)[number]) {
    const visit = latestVisit(child)
    const esc = escalationOf(child.id)
    return (
      <ChildCard
        key={child.id}
        child={child}
        onClick={() => navigate(`/kader/kunjungan/${child.id}`)}
        meta={
          <>
            <span style={{ display: 'block' }}>Ukur terakhir {visit.date}</span>
            {esc ? <span style={{ display: 'block' }}>{esc.id}</span> : null}
          </>
        }
        right={<StatusBadge label={visit.alertLabel} status={visit.alert === 'konsultasi' ? 'danger' : visit.alert === 'pemantauan' ? 'warn' : 'ok'} size="sm" />}
      />
    )
  }

  return (
    <KaderLayout title="Catat pengukuran" back={false}>
      <div>
        <h2 className="h1">Antrean hari ini</h2>
        <p className="sub">
          Posyandu Melati · 23 Des 2026 · {doneToday} dari {children.length} anak sudah diukur
        </p>
      </div>

      <div className="toolbar">
        <div className="field__control grow" role="search">
          <span className="field__icon" style={{ paddingLeft: 12, paddingRight: 0 }} aria-hidden="true">
            <Search size={18} />
          </span>
          <input
            type="search"
            placeholder="Cari nama atau NIK anak"
            aria-label="Cari nama atau NIK anak"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="chips" role="group" aria-label="Filter antrean">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className="chip"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p className="h3">Tidak ada anak yang cocok</p>
          <p className="sub" style={{ marginTop: 4 }}>
            Coba kata kunci lain atau ubah filter.
          </p>
        </div>
      ) : null}

      {belum.length > 0 ? (
        <section className="stack" aria-label="Belum diukur">
          <h3 className="sub" style={{ fontWeight: 600, letterSpacing: 0.6 }}>
            BELUM DIUKUR
          </h3>
          <div className="card-grid">{belum.map((c) => renderCard(c))}</div>
        </section>
      ) : null}

      {sudah.length > 0 ? (
        <section className="stack" aria-label="Sudah diukur hari ini">
          <h3 className="sub" style={{ fontWeight: 600, letterSpacing: 0.6 }}>
            SUDAH DIUKUR HARI INI
          </h3>
          <div className="card-grid">{sudah.map((c) => renderCard(c))}</div>
        </section>
      ) : null}
    </KaderLayout>
  )
}
