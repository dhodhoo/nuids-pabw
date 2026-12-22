// Langkah 2 dari 3: Kondisi anak & catatan kunjungan.
// Data alergi/preferensi/anggaran ditampilkan dari profil anak (hanya baca).

import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ChildCard } from '../../components/ChildCard'
import { Field } from '../../components/Field'
import { KaderLayout } from '../../components/KaderLayout'
import { Stepper } from '../../components/Stepper'
import { formatRupiah } from '../../lib/format'
import { useStore } from '../../lib/store'
import type { Condition } from '../../lib/types'
import { readDraft, writeDraft, type Draft } from './draft'

const CONDITIONS: { value: Condition; label: string }[] = [
  { value: 'sehat', label: 'Sehat' },
  { value: 'batuk-pilek', label: 'Batuk / pilek' },
  { value: 'demam', label: 'Demam' },
]

export function VisitStep2Page() {
  const { childId = '' } = useParams()
  const navigate = useNavigate()
  const { childById } = useStore()
  const child = childById(childId)
  const [draft, setDraft] = useState<Draft>(() => readDraft(childId))

  if (!child) {
    return (
      <KaderLayout title="Catat kunjungan" back="/kader/antrean">
        <p className="h3">Anak tidak ditemukan</p>
      </KaderLayout>
    )
  }

  const save = (next: 'kembali' | 'tinjau') => {
    writeDraft(child.id, draft)
    navigate(next === 'kembali' ? `/kader/kunjungan/${child.id}` : `/kader/kunjungan/${child.id}/tinjau`)
  }

  return (
    <KaderLayout
      title="Catat kunjungan"
      back={`/kader/kunjungan/${child.id}`}
      action={
        <>
          <Button variant="secondary" onClick={() => save('kembali')}>
            Kembali
          </Button>
          <Button onClick={() => save('tinjau')}>Lanjut ke tinjauan</Button>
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
            {CONDITIONS.map((c) => (
              <button
                key={c.value}
                type="button"
                className="segment__item"
                aria-pressed={draft.condition === c.value}
                onClick={() => setDraft({ ...draft, condition: c.value })}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>

        <Field label="Catatan kunjungan (opsional)" htmlFor="notes">
          <textarea
            id="notes"
            rows={3}
            maxLength={300}
            placeholder="Misalnya nafsu makan, keluhan, atau saran untuk orang tua"
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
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
            {[
              ['Alergi', child.allergies],
              ['Preferensi', child.preferences],
              ['Anggaran harian', formatRupiah(child.dailyBudget)],
            ].map(([k, v]) => (
              <div key={k} className="row row--between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
                <dt className="sub">{k}</dt>
                <dd className="body-sm" style={{ margin: 0, fontWeight: 600, textAlign: 'right' }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p className="sub" style={{ marginTop: 4 }}>
            Dipakai untuk menyusun menu yang sesuai. Data ini sudah terisi dari profil anak.
          </p>
        </section>
      </div>
    </KaderLayout>
  )
}
