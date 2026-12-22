// Langkah 3 dari 3: Tinjau ringkasan lalu simpan.
// Kalau nilai terlihat janggal, muncul dialog konfirmasi dulu sebelum disimpan.

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { KaderLayout } from '../../components/KaderLayout'
import { Stepper } from '../../components/Stepper'
import { formatDate, formatDecimal, parseDecimal } from '../../lib/format'
import { useStore } from '../../lib/store'
import { ageInMonths } from '../../lib/zscore'
import { clearDraft, readDraft, type Draft } from './draft'

const CONDITION_LABEL: Record<Draft['condition'], string> = {
  sehat: 'Sehat',
  'batuk-pilek': 'Batuk / pilek',
  demam: 'Demam',
}

const MEASURE_LABEL: Record<Draft['measureType'], string> = {
  telentang: 'Telentang',
  berdiri: 'Berdiri',
}

export function VisitStep3Page() {
  const { childId = '' } = useParams()
  const navigate = useNavigate()
  const { childById, latestVisitOf, addVisit } = useStore()
  const child = childById(childId)
  const [draft] = useState<Draft>(() => readDraft(childId))
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)

  if (!child) {
    return (
      <KaderLayout title="Catat kunjungan" back="/kader/antrean">
        <p className="h3">Anak tidak ditemukan</p>
      </KaderLayout>
    )
  }

  const weight = parseDecimal(draft.weightRaw)
  const height = parseDecimal(draft.heightRaw)
  const last = latestVisitOf(child.id)
  const age = ageInMonths(child.birthDate, draft.date)

  if (weight === null || height === null) {
    return (
      <KaderLayout title="Catat kunjungan" back={`/kader/kunjungan/${child.id}`}>
        <div className="form-column">
          <p className="h3">Isian pengukuran belum lengkap</p>
          <p className="sub">Kembali ke langkah pengukuran untuk mengisi berat dan tinggi badan.</p>
          <Button onClick={() => navigate(`/kader/kunjungan/${child.id}`)}>Kembali ke pengukuran</Button>
        </div>
      </KaderLayout>
    )
  }

  // Nilai janggal dikonfirmasi sebelum disimpan (DESIGN_SYSTEM §1.4, §7)
  const jump = last ? Math.abs(weight - last.weightKg) : 0
  const implausible =
    (last !== undefined && jump > 3) || (age < 12 && weight > 15) || (age < 24 && weight > 22) || weight > 60
  const reason =
    last && jump > 3
      ? `Selisih ${formatDecimal(jump)} kg dari kunjungan terakhir (${formatDecimal(last.weightKg)} kg) tidak wajar untuk satu bulan.`
      : `Berat ${formatDecimal(weight)} kg tidak wajar untuk anak ${age} bulan.`

  const rows: [string, string][] = [
    ['Tanggal', formatDate(draft.date)],
    ['Berat badan', `${formatDecimal(weight)} kg`],
    ['Tinggi badan', `${height} cm`],
    ['Cara ukur', MEASURE_LABEL[draft.measureType]],
    ['Kondisi', CONDITION_LABEL[draft.condition]],
  ]

  const persist = () => {
    setSaving(true)
    const visit = addVisit(child, {
      date: draft.date,
      weightKg: weight,
      heightCm: height,
      measureType: draft.measureType,
      condition: draft.condition,
      notes: draft.notes.trim(),
    })
    clearDraft(child.id)
    navigate(`/kader/hasil/${visit.id}`, { replace: true, state: { justSaved: true } })
  }

  const submit = () => {
    if (implausible) {
      setConfirming(true)
      return
    }
    persist()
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
          <Button onClick={submit} loading={saving} loadingLabel="Menyimpan…">
            Simpan pengukuran
          </Button>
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
            {rows.map(([k, v]) => (
              <div key={k} className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
                <dt className="sub">{k}</dt>
                <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {draft.notes.trim() ? (
          <section className="card">
            <h3 className="body-sm" style={{ fontWeight: 600 }}>
              Catatan kunjungan
            </h3>
            <p className="sub" style={{ marginTop: 6 }}>
              {draft.notes.trim()}
            </p>
          </section>
        ) : null}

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
          weight={weight}
          age={age}
          reason={reason}
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false)
            persist()
          }}
        />
      ) : null}
    </KaderLayout>
  )
}

function ConfirmDialog({
  weight,
  age,
  reason,
  onCancel,
  onConfirm,
}: {
  weight: number
  age: number
  reason: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <>
      <div className="scrim" onClick={onCancel} aria-hidden="true" />
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
      >
        <h2 id="confirm-title" className="h3">
          Periksa kembali hasil ukur
        </h2>
        <p style={{ marginTop: 12, fontSize: 16, lineHeight: '24px' }}>
          Berat {formatDecimal(weight)} kg untuk anak {age} bulan. Sudah benar?
        </p>
        <p id="confirm-desc" className="sub" style={{ marginTop: 12 }}>
          {reason} Periksa timbangan dan posisi anak, lalu pilih.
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
