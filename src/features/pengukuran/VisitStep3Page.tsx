// Langkah 3 dari 3: Tinjau ringkasan lalu simpan.
// Kalau nilai terlihat janggal, muncul dialog konfirmasi dulu sebelum disimpan.

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { KaderLayout } from '../../components/KaderLayout'
import { Stepper } from '../../components/Stepper'
import { childById } from '../../data'

export function VisitStep3Page() {
  const { childId } = useParams()
  const navigate = useNavigate()
  const child = childById(childId ?? '')
  const [confirming, setConfirming] = useState(false)

  if (!child) {
    return (
      <KaderLayout title="Catat kunjungan" back="/kader/antrean">
        <p className="h3">Anak tidak ditemukan</p>
      </KaderLayout>
    )
  }

  // Ringkasan isian (contoh statis agar mudah ditampilkan di halaman tinjau).
  const rows = [
    ['Tanggal', '23 Des 2026'],
    ['Berat badan', '6,0 kg'],
    ['Tinggi badan', '61 cm'],
    ['Cara ukur', 'Telentang'],
    ['Kondisi', 'Sehat'],
  ]

  // Nilai janggal: berat 6,0 kg untuk anak 8 bulan tidak wajar -> minta konfirmasi.
  function submit() {
    setConfirming(true)
  }

  return (
    <KaderLayout
      title="Catat kunjungan"
      back={`/kader/kunjungan/${child.id}/kondisi`}
      action={
        <>
          <Button variant="secondary" onClick={() => navigate(`/kader/kunjungan/${child.id}/kondisi`)}>
            Kembali
          </Button>
          <Button onClick={submit}>Simpan pengukuran</Button>
        </>
      }
    >
      <div className="form-column">
        <Stepper step={3} />
        <ChildCard child={child} compact />

        <section className="card" aria-label="Ringkasan pengukuran">
          <div className="row row--between" style={{ marginBottom: 8 }}>
            <h3 className="body-sm" style={{ fontWeight: 600 }}>
              Ringkasan pengukuran
            </h3>
            <button type="button" className="link" onClick={() => navigate(`/kader/kunjungan/${child.id}`)}>
              Ubah
            </button>
          </div>
          <dl style={{ margin: 0 }}>
            {rows.map(([k, v], i) => (
              <div
                key={k}
                className="row row--between"
                style={{ padding: '10px 0', borderTop: i === 0 ? undefined : '1px solid var(--border)' }}
              >
                <dt className="sub">{k}</dt>
                <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="callout callout--info">
          <span className="callout__icon" aria-hidden="true">
            i
          </span>
          <span>
            Status gizi dihitung setelah disimpan. Bila hasil ukur terlihat janggal, sistem meminta konfirmasi lebih
            dulu.
          </span>
        </div>

        <p className="sub">Data kunjungan tidak dapat diubah setelah disimpan.</p>
      </div>

      {confirming ? (
        <ConfirmDialog
          onCancel={() => setConfirming(false)}
          onConfirm={() => navigate(`/kader/hasil/${child.id}`, { replace: true, state: { justSaved: true } })}
        />
      ) : null}
    </KaderLayout>
  )
}

// Dialog konfirmasi kalau nilai ukur terlihat janggal.
function ConfirmDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <>
      <div className="scrim" onClick={onCancel} aria-hidden="true" />
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title" className="h3">
          Periksa kembali hasil ukur
        </h2>
        <p style={{ marginTop: 12, fontSize: 16, lineHeight: '24px' }}>
          Berat 6,0 kg untuk anak 8 bulan. Sudah benar?
        </p>
        <p className="sub" style={{ marginTop: 12 }}>
          Berat 6,0 kg tidak wajar untuk anak 8 bulan. Periksa timbangan dan posisi anak, lalu pilih.
        </p>
        <div className="stack" style={{ marginTop: 20, gap: 8 }}>
          <Button onClick={onConfirm} block>
            Nilai sudah benar
          </Button>
          <Button variant="secondary" onClick={onCancel} block>
            Periksa ulang
          </Button>
        </div>
      </div>
    </>
  )
}
