// Langkah 1 dari 3: Pengukuran (tanggal, berat, tinggi, cara ukur).
// Semua isian hanya disimpan di state React (useState) halaman ini.

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { Field } from '../../components/Field'
import { KaderLayout } from '../../components/KaderLayout'
import { Stepper } from '../../components/Stepper'
import { childById, latestVisit } from '../../data'

export function VisitStep1Page() {
  const { childId } = useParams()
  const navigate = useNavigate()
  const child = childById(childId ?? '')
  const last = child ? latestVisit(child) : undefined

  const [date, setDate] = useState('2026-12-23')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [measureType, setMeasureType] = useState('telentang')
  const [errors, setErrors] = useState<{ weight?: string; height?: string }>({})

  if (!child || !last) {
    return (
      <KaderLayout title="Catat kunjungan" back="/kader/antrean">
        <p className="h3">Anak tidak ditemukan</p>
        <Button variant="secondary" onClick={() => navigate('/kader/antrean')}>
          Kembali ke antrean
        </Button>
      </KaderLayout>
    )
  }

  // Teks bantuan di bawah input berat: menunjukkan data kunjungan terakhir.
  const weightHint = weight
    ? `Kunjungan terakhir: ${last.weightKg} kg · ${last.heightCm} cm.`
    : 'Masukkan angka, boleh pakai koma atau titik.'

  // Cek isian sederhana sebelum lanjut ke langkah 2.
  function next() {
    const e: { weight?: string; height?: string } = {}
    if (!weight) e.weight = 'Masukkan berat badan dalam kg.'
    if (!height) e.height = 'Masukkan tinggi badan dalam cm.'
    setErrors(e)
    if (Object.keys(e).length > 0) return
    navigate(`/kader/kunjungan/${child!.id}/kondisi`)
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
          <Field label="Tanggal pengukuran" htmlFor="date">
            <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>

          <Field label="Berat badan" htmlFor="weight" unit="kg" error={errors.weight} helper={weightHint}>
            <input
              id="weight"
              inputMode="decimal"
              placeholder="0,0"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </Field>

          <Field label="Tinggi badan" htmlFor="height" unit="cm" error={errors.height}>
            <input
              id="height"
              inputMode="decimal"
              placeholder="0"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </Field>
        </div>

        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field__label" style={{ marginBottom: 6 }}>
            Cara ukur
          </legend>
          <div className="segment" role="group" aria-label="Cara ukur">
            <button
              type="button"
              className="segment__item"
              aria-pressed={measureType === 'telentang'}
              onClick={() => setMeasureType('telentang')}
            >
              Telentang
            </button>
            <button
              type="button"
              className="segment__item"
              aria-pressed={measureType === 'berdiri'}
              onClick={() => setMeasureType('berdiri')}
            >
              Berdiri
            </button>
          </div>
          <p className="sub" style={{ marginTop: 8 }}>
            Ukur panjang badan telentang untuk anak di bawah 24 bulan.
          </p>
        </fieldset>

        <div className="callout callout--info">
          <span className="callout__icon" aria-hidden="true">
            i
          </span>
          <span>
            Nilai dibandingkan otomatis dengan kunjungan terakhir ({last.weightKg} kg · {last.heightCm} cm,{' '}
            {last.date}).
          </span>
        </div>
      </div>
    </KaderLayout>
  )
}
