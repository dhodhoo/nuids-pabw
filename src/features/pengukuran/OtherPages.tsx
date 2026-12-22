// Dua halaman Kader sederhana:
// - ChildrenPage : daftar semua anak (cari + klik untuk lihat hasil)
// - SyncPage     : ringkasan data dummy di memori (tidak ada penyimpanan)

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChildCard } from '../../components/ChildCard'
import { KaderLayout } from '../../components/KaderLayout'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate, formatDecimal } from '../../lib/format'
import { alertStatus } from '../../lib/status'
import { useStore } from '../../lib/store'

export function ChildrenPage() {
  const { state, latestVisitOf } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const children = state.children.filter((c) => {
    const q = query.trim().toLowerCase()
    return !q || c.name.toLowerCase().includes(q) || c.nik.includes(q)
  })

  return (
    <KaderLayout title="Anak" back={false}>
      <input
        type="search"
        className="search-input"
        placeholder="Cari nama atau NIK anak"
        aria-label="Cari nama atau NIK anak"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="card-grid">
        {children.map((c) => {
          const v = latestVisitOf(c.id)
          return (
            <ChildCard
              key={c.id}
              child={c}
              onClick={() => navigate(v ? `/kader/hasil/${v.id}` : `/kader/kunjungan/${c.id}`)}
              meta={
                v
                  ? `Ukur terakhir ${formatDate(v.date)} · ${formatDecimal(v.weightKg)} kg · ${v.heightCm} cm`
                  : 'Belum ada pengukuran. Catat pengukuran pertama.'
              }
              right={
                v ? (
                  <StatusBadge label={v.result.alertLabel} status={alertStatus(v.result.alert)} size="sm" />
                ) : undefined
              }
            />
          )
        })}
      </div>
      {children.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p className="h3">Anak tidak ditemukan</p>
          <p className="sub" style={{ marginTop: 4 }}>
            Coba kata kunci lain.
          </p>
        </div>
      ) : null}
    </KaderLayout>
  )
}

export function SyncPage() {
  const { state } = useStore()
  const [online] = useState(() => navigator.onLine)
  return (
    <KaderLayout title="Sinkron" back={false}>
      <div className={`callout ${online ? 'callout--ok' : 'callout--warn'}`}>
        <span className="callout__icon" aria-hidden="true">
          {online ? '✓' : '!'}
        </span>
        <div>
          <strong style={{ display: 'block' }}>{online ? 'Terhubung ke internet' : 'Sedang luring'}</strong>
          <span>
            {online
              ? 'Data tersimpan di HP dan akan dikirim ke server saat terhubung.'
              : 'Tersimpan di HP, belum terkirim. Data tidak hilang saat aplikasi ditutup.'}
          </span>
        </div>
      </div>

      <section className="card">
        <h2 className="body-sm" style={{ fontWeight: 600 }}>
          Ringkasan data lokal
        </h2>
        <dl style={{ margin: '12px 0 0' }}>
          {[
            ['Anak', state.children.length],
            ['Kunjungan tercatat', state.visits.length],
            ['Kasus eskalasi', state.escalations.length],
          ].map(([k, v]) => (
            <div key={k} className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <dt className="sub">{k}</dt>
              <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                {v}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="sub">
        Prototipe ini memakai data dummy di memori React: perubahan hilang saat halaman di-refresh. Pada sistem
        lengkap, data dikirim ke REST API NestJS dan disimpan di Supabase.
      </p>
    </KaderLayout>
  )
}
