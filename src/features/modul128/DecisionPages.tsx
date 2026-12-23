// SD-08: keputusan rujukan oleh Konsulen.
import type { FormEvent } from 'react'
import { AppBar } from '../../components/AppBar'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import { useStore } from './data'
import type { Child, Decision, Escalation } from './data'

export function DecisionView({ item, child }: { item: Escalation; child: Child }) {
  const d = item.decision!
  return (
    <div className="callout callout--info">
      <div>
        <strong>{d.type === 'rujuk' ? 'Surat rujukan ke Dokter Spesialis Anak' : 'Ditangani di Posyandu'}</strong>
        <p>{child.name}, NIK {child.nik}</p>
        <p>Alasan: {d.reason}</p>
        <p>Instruksi: {d.instruction}</p>
        <p className="sub">{d.by}, {d.at}</p>
        {d.type === 'rujuk' ? <button type="button" className="link" onClick={() => window.print()}>Cetak atau simpan PDF</button> : null}
      </div>
    </div>
  )
}

export function KonsulenDecisionPage() {
  const { state, childById, startReview, decide } = useStore()

  function submit(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const reason = String(f.get('reason')).trim()
    const instruction = String(f.get('instruction')).trim()
    if (reason && instruction && window.confirm('Keputusan tidak bisa diubah. Tetapkan?'))
      decide(id, { type: f.get('type') as Decision['type'], reason, instruction })
  }

  return (
    <>
      <AppBar title="Keputusan rujuk" back="/konsulen/tinjauan" />
      <main className="page">
        {state.escalations.map((x) => {
          const child = childById(x.childId)
          if (!child) return null
          return (
            <section key={x.id} className="form-column card">
              <p className="h3">{child.name}</p>
              <p className="sub">{x.id}. {x.clinicalNote}</p>
              {x.decision ? <DecisionView item={x} child={child} /> : x.status === 'menunggu-telaah' ? (
                <Button variant="secondary" onClick={() => startReview(x.id)}>Mulai telaah</Button>
              ) : (
                <form className="stack" onSubmit={(e) => submit(e, x.id)}>
                  <Field label="Keputusan" htmlFor={`type-${x.id}`}>
                    <select id={`type-${x.id}`} name="type"><option value="rujuk">Rujuk ke DSA</option><option value="posyandu">Tangani di Posyandu</option></select>
                  </Field>
                  <Field label="Alasan" htmlFor={`reason-${x.id}`}><textarea id={`reason-${x.id}`} name="reason" required /></Field>
                  <Field label="Instruksi tindak lanjut" htmlFor={`ins-${x.id}`}><textarea id={`ins-${x.id}`} name="instruction" required /></Field>
                  <Button type="submit">Tetapkan keputusan</Button>
                </form>
              )}
            </section>
          )
        })}
      </main>
    </>
  )
}
