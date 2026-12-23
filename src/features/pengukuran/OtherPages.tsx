// Dua halaman Kader sederhana:
// - ChildrenPage : daftar semua anak (cari + klik untuk lihat hasil)
// - SyncPage     : ringkasan data dummy (tidak ada penyimpanan)

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChildCard } from '../../components/ChildCard'
import { KaderLayout } from '../../components/KaderLayout'
import { StatusBadge } from '../../components/StatusBadge'
import { children, escalations, latestVisit } from '../../data'

export function ChildrenPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const keyword = query.trim().toLowerCase()
  const hasil = children.filter(
    (c) => !keyword || c.name.toLowerCase().includes(keyword) || c.nik.includes(keyword),
  )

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
        {hasil.map((c) => {
          const v = latestVisit(c)
          return (
            <ChildCard
              key={c.id}
              child={c}
              onClick={() => navigate(`/kader/hasil/${c.id}`)}
              meta={`Ukur terakhir ${v.date} · ${v.weightKg} kg · ${v.heightCm} cm`}
              right={<StatusBadge label={v.alertLabel} status={v.alert === 'konsultasi' ? 'danger' : v.alert === 'pemantauan' ? 'warn' : 'ok'} size="sm" />}
            />
          )
        })}
      </div>
      {hasil.length === 0 ? (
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
  const [online] = useState(() => navigator.onLine)
  return (
    <KaderLayout title="Sinkron" back={false}>
      <div className={'callout ' + (online ? 'callout--ok' : 'callout--warn')}>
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
          <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
            <dt className="sub">Anak</dt>
            <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
              {children.length}
            </dd>
          </div>
          <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
            <dt className="sub">Kunjungan tercatat</dt>
            <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
              {children.reduce((jumlah, c) => jumlah + c.visits.length, 0)}
            </dd>
          </div>
          <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
            <dt className="sub">Kasus eskalasi</dt>
            <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
              {escalations.length}
            </dd>
          </div>
        </dl>
      </section>

      <p className="sub">
        Prototipe ini memakai data dummy statis di file data.ts. Tidak ada penyimpanan; refresh halaman mengembalikan
        tampilan ke data awal.
      </p>
    </KaderLayout>
  )
}
