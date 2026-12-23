// Langkah 2 dari 3: Kondisi anak & catatan kunjungan.
// Data alergi/preferensi/anggaran ditampilkan dari profil anak (hanya baca).

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { Field } from '../../components/Field'
import { KaderLayout } from '../../components/KaderLayout'
import { Stepper } from '../../components/Stepper'
import { childById } from '../../data'

export function VisitStep2Page() {
  const { childId } = useParams()
  const navigate = useNavigate()
  const child = childById(childId ?? '')
  const [condition, setCondition] = useState('sehat')
  const [notes, setNotes] = useState('')

  if (!child) {
    return (
      <KaderLayout title="Catat kunjungan" back="/kader/antrean">
        <p className="h3">Anak tidak ditemukan</p>
      </KaderLayout>
    )
  }

  return (
    <KaderLayout
      title="Catat kunjungan"
      back={`/kader/kunjungan/${child.id}`}
      action={
        <>
          <Button variant="secondary" onClick={() => navigate(`/kader/kunjungan/${child.id}`)}>
            Kembali
          </Button>
          <Button onClick={() => navigate(`/kader/kunjungan/${child.id}/tinjau`)}>Lanjut ke tinjauan</Button>
        </>
      }
    >
      <div className="form-column">
        <Stepper step={2} />
        <ChildCard child={child} compact />

        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field__label" style={{ marginBottom: 6 }}>
            Kondisi anak
          </legend>
          <div className="segment" role="group" aria-label="Kondisi anak">
            <button
              type="button"
              className="segment__item"
              aria-pressed={condition === 'sehat'}
              onClick={() => setCondition('sehat')}
            >
              Sehat
            </button>
            <button
              type="button"
              className="segment__item"
              aria-pressed={condition === 'batuk-pilek'}
              onClick={() => setCondition('batuk-pilek')}
            >
              Batuk / pilek
            </button>
            <button
              type="button"
              className="segment__item"
              aria-pressed={condition === 'demam'}
              onClick={() => setCondition('demam')}
            >
              Demam
            </button>
          </div>
        </fieldset>

        <Field label="Catatan kunjungan (opsional)" htmlFor="notes">
          <textarea
            id="notes"
            rows={3}
            maxLength={300}
            placeholder="Misalnya nafsu makan, keluhan, atau saran untuk orang tua"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>

        <section className="card" aria-label="Data anak dari profil">
          <div className="row row--between">
            <h3 className="body-sm" style={{ fontWeight: 600 }}>
              Data anak dari profil
            </h3>
            <span className="sub">Terisi otomatis</span>
          </div>
          <dl style={{ margin: '12px 0 0' }}>
            <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <dt className="sub">Alergi</dt>
              <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                {child.allergies}
              </dd>
            </div>
            <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <dt className="sub">Preferensi</dt>
              <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                {child.preferences}
              </dd>
            </div>
            <div className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <dt className="sub">Anggaran harian</dt>
              <dd className="body-sm" style={{ margin: 0, fontWeight: 600 }}>
                {child.dailyBudget}
              </dd>
            </div>
          </dl>
          <p className="sub" style={{ marginTop: 4 }}>
            Dipakai untuk menyusun menu yang sesuai. Data ini sudah terisi dari profil anak.
          </p>
        </section>
      </div>
    </KaderLayout>
  )
}
