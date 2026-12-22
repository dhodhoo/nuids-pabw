// Langkah 1 dari 3: Pengukuran (tanggal, berat, tinggi, cara ukur).
// Data sementara disimpan di draft.ts agar bisa dilanjutkan ke langkah 2 & 3.

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { Field } from '../../components/Field'
import { KaderLayout } from '../../components/KaderLayout'
import { Stepper } from '../../components/Stepper'
import { formatDate, formatDecimal, parseDecimal, todayISO } from '../../lib/format'
import { useStore } from '../../lib/store'
import { readDraft, writeDraft, type Draft } from './draft'

export function VisitStep1Page() {
  const { childId = '' } = useParams()
  const navigate = useNavigate()
  const { childById, latestVisitOf } = useStore()
  const child = childById(childId)

  const [draft, setDraft] = useState<Draft>(() => readDraft(childId))
  const [errors, setErrors] = useState<{ weight?: string; height?: string; date?: string }>({})

  const last = child ? latestVisitOf(child.id) : undefined
  const weight = parseDecimal(draft.weightRaw)
  const height = parseDecimal(draft.heightRaw)

  // Teks bantuan di bawah input berat: memberi tahu selisih dari kunjungan terakhir.
  let weightHint = 'Masukkan angka, boleh pakai koma atau titik.'
  if (last && weight !== null) {
    const diff = weight - last.weightKg
    if (weight <= 0) {
      weightHint = 'Berat harus lebih dari 0 kg.'
    } else if (Math.abs(diff) > 3) {
      weightHint = `Naik/turun ${formatDecimal(Math.abs(diff))} kg dari kunjungan terakhir (${formatDecimal(last.weightKg)} kg). Periksa timbangan.`
    } else {
      weightHint = `Kunjungan terakhir: ${formatDecimal(last.weightKg)} kg · ${last.heightCm} cm.`
    }
  }

  if (!child) {
    return (
      <KaderLayout title="Catat kunjungan" back="/kader/antrean">
        <p className="h3">Anak tidak ditemukan</p>
        <Button variant="secondary" onClick={() => navigate('/kader/antrean')}>
          Kembali ke antrean
        </Button>
      </KaderLayout>
    )
  }

  const validate = () => {
    const e: typeof errors = {}
    if (!draft.date) e.date = 'Tanggal pengukuran wajib diisi.'
    else if (draft.date > todayISO()) e.date = 'Tanggal tidak boleh di masa depan.'
    if (weight === null) e.weight = 'Masukkan berat badan dalam kg.'
    else if (weight <= 0 || weight > 60) e.weight = 'Berat 0–60 kg. Periksa satuan.'
    if (height === null) e.height = 'Masukkan tinggi badan dalam cm.'
    else if (height <= 20 || height > 150) e.height = 'Tinggi 20–150 cm. Periksa satuan.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    if (!validate()) return
    writeDraft(child.id, draft)
    navigate(`/kader/kunjungan/${child.id}/kondisi`)
  }

  return (
    <KaderLayout
      title="Catat kunjungan"
      back="/kader/antrean"
      action={<Button onClick={next}>Lanjut ke kondisi</Button>}
    >
      <div className="form-column">
        <Stepper step={1} />
        <ChildCard child={child} compact />

        <div className="form-grid">
          <Field label="Tanggal pengukuran" htmlFor="date" error={errors.date}>
            <input
              id="date"
              type="date"
              value={draft.date}
              max={todayISO()}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
            />
          </Field>

          <Field label="Berat badan" htmlFor="weight" unit="kg" error={errors.weight} helper={weightHint}>
            <input
              id="weight"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0,0"
              value={draft.weightRaw}
              onChange={(e) => setDraft({ ...draft, weightRaw: e.target.value })}
              aria-describedby="weight-hint"
            />
          </Field>

          <Field label="Tinggi badan" htmlFor="height" unit="cm" error={errors.height}>
            <input
              id="height"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={draft.heightRaw}
              onChange={(e) => setDraft({ ...draft, heightRaw: e.target.value })}
            />
          </Field>
        </div>

        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field__label" style={{ marginBottom: 6 }}>
            Cara ukur
          </legend>
          <div className="segment" role="group" aria-label="Cara ukur">
            {(
              [
                ['telentang', 'Telentang'],
                ['berdiri', 'Berdiri'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className="segment__item"
                aria-pressed={draft.measureType === value}
                onClick={() => setDraft({ ...draft, measureType: value })}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="sub" style={{ marginTop: 8 }}>
            Ukur panjang badan telentang untuk anak di bawah 24 bulan.
          </p>
        </fieldset>

        {last ? (
          <div className="callout callout--info">
            <span className="callout__icon" aria-hidden="true">
              i
            </span>
            <span>
              Nilai dibandingkan otomatis dengan kunjungan terakhir ({formatDecimal(last.weightKg)} kg ·{' '}
              {last.heightCm} cm, {formatDate(last.date)}).
            </span>
          </div>
        ) : (
          <div className="callout callout--info">
            <span className="callout__icon" aria-hidden="true">
              i
            </span>
            <span>Ini pengukuran pertama untuk anak ini.</span>
          </div>
        )}
      </div>
    </KaderLayout>
  )
}
