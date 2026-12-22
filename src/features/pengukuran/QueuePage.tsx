// Halaman "Antrean" untuk Kader:
// menampilkan daftar anak yang belum diukur hari ini, bisa dicari dan difilter.
// Klik kartu anak -> masuk ke langkah 1 pengukuran.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { ChildCard } from '../../components/ChildCard'
import { KaderLayout } from '../../components/KaderLayout'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate } from '../../lib/format'
import { alertStatus } from '../../lib/status'
import { useStore } from '../../lib/store'
import type { Child, Visit } from '../../lib/types'

type Filter = 'semua' | 'belum' | 'tindak'

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'belum', label: 'Belum diukur' },
  { key: 'tindak', label: 'Perlu tindak lanjut' },
]

function isToday(iso: string): boolean {
  return new Date(iso).toDateString() === new Date().toDateString()
}

export function QueuePage() {
  const { state, latestVisitOf, escalationFor } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('belum')

  // 1) Ambil semua anak beserta kunjungan terakhirnya.
  // 2) Saring berdasarkan kata pencarian dan chip filter yang dipilih.
  const keyword = query.trim().toLowerCase()
  const rows = state.children
    .map((child) => ({ child, visit: latestVisitOf(child.id) }))
    .filter(({ child }) => {
      if (!keyword) return true
      return child.name.toLowerCase().includes(keyword) || child.nik.includes(keyword)
    })
    .filter(({ visit }) => {
      if (filter === 'semua') return true
      if (filter === 'belum') return !visit || !isToday(visit.date)
      return visit?.result.needsEscalation ?? false
    })

  const belum = rows.filter((r) => !r.visit || !isToday(r.visit.date))
  const sudah = rows.filter((r) => r.visit && isToday(r.visit.date))
  const total = state.children.length
  const doneToday = state.children.filter((c) => {
    const v = latestVisitOf(c.id)
    return v && isToday(v.date)
  }).length

  // Satu kartu anak: dipakai untuk daftar "Belum diukur" dan "Sudah diukur".
  const renderCard = (child: Child, visit?: Visit) => {
    const alert = visit?.result.alert
    const esc = visit ? escalationFor(visit.id) : undefined
    return (
      <ChildCard
        key={child.id}
        child={child}
        onClick={() => navigate(`/kader/kunjungan/${child.id}`)}
        meta={
          visit ? (
            <>
              <span style={{ display: 'block' }}>Ukur terakhir {formatDate(visit.date)}</span>
              {esc ? <span style={{ display: 'block' }}>{esc.id}</span> : null}
            </>
          ) : (
            'Belum ada pengukuran'
          )
        }
        right={
          alert ? (
            <StatusBadge label={visit!.result.alertLabel} status={alertStatus(alert)} size="sm" />
          ) : undefined
        }
      />
    )
  }

  return (
    <KaderLayout title="Catat pengukuran" back={false}>
      <div>
        <h2 className="h1">Antrean hari ini</h2>
        <p className="sub">
          Posyandu Melati · {formatDate(new Date().toISOString())} · {doneToday} dari {total} anak sudah diukur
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

      <div className="queue-sections">
        {belum.length > 0 ? (
          <section className="stack" aria-label="Belum diukur">
            <h3 className="sub" style={{ fontWeight: 600, letterSpacing: 0.6 }}>
              BELUM DIUKUR
            </h3>
            <div className="card-grid">{belum.map(({ child, visit }) => renderCard(child, visit))}</div>
          </section>
        ) : null}

        {sudah.length > 0 ? (
          <section className="stack" aria-label="Sudah diukur hari ini">
            <h3 className="sub" style={{ fontWeight: 600, letterSpacing: 0.6 }}>
              SUDAH DIUKUR HARI INI
            </h3>
            <div className="card-grid">{sudah.map(({ child, visit }) => renderCard(child, visit))}</div>
          </section>
        ) : null}
      </div>
    </KaderLayout>
  )
}
