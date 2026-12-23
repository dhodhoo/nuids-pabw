// SD-02: data anak (Kader) dan consent (Orang Tua/Wali).
import { useState } from 'react'
import type { FormEvent } from 'react'
import { AppBar } from '../../components/AppBar'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'
import { KaderLayout } from '../../components/KaderLayout'
import { now, useStore } from './data'
import type { Child } from './data'
import { useAuth } from './auth'
import { DecisionView } from './DecisionPages'

const LABEL: Record<Child['status'], string> = {
  'menunggu-consent': 'Menunggu Consent',
  'menunggu-profil': 'Menunggu Profil',
  aktif: 'Aktif',
  ditangguhkan: 'Ditangguhkan',
}
const read = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
}
const input = (name: string, label: string, type = 'text', extra: object = {}) => (
  <Field label={label} htmlFor={name}><input id={name} name={name} type={type} required {...extra} /></Field>
)

export function KaderConsentPage() {
  const { state, saveChild } = useStore()
  const { accounts, addAccount } = useAuth()
  const [message, setMessage] = useState('')

  function add(e: FormEvent<HTMLFormElement>) {
    const f = read(e)
    const email = f.email.trim().toLowerCase()
    const account = accounts.find((a) => a.email === email)
    if (state.children.some((c) => c.nik === f.nik)) return setMessage('NIK sudah terdaftar.')
    if (account && account.role !== 'wali') return setMessage('Email itu dipakai akun petugas.')
    if (!account) addAccount({ email, password: 'demo123', name: f.wali, role: 'wali' })
    saveChild({
      id: `c-${Date.now()}`, name: f.name, nik: f.nik, birthDate: f.birthDate, sex: f.sex as Child['sex'],
      motherName: f.wali, waliEmail: email,
      allergies: '', preferences: '', dailyBudget: 0, status: 'menunggu-consent',
    })
    setMessage(account ? 'Tersimpan, menunggu consent wali.' : 'Tersimpan. Akun wali dibuat dengan sandi demo123.')
    ;(e.target as HTMLFormElement).reset()
  }

  return (
    <KaderLayout title="Daftarkan anak" back="/kader/antrean">
      <form className="form-column card" onSubmit={add}>
        {input('name', 'Nama anak')}
        {input('nik', 'NIK (16 digit)', 'text', { pattern: '\\d{16}', inputMode: 'numeric' })}
        {input('birthDate', 'Tanggal lahir', 'date', { max: new Date().toISOString().slice(0, 10) })}
        <Field label="Jenis kelamin" htmlFor="sex">
          <select id="sex" name="sex"><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
        </Field>
        {input('wali', 'Nama wali')}
        {input('email', 'Email wali', 'email')}
        <Button type="submit">Simpan</Button>
        {message ? <p role="status" className="sub">{message}</p> : null}
      </form>
      {state.children.filter((c) => c.status !== 'aktif').map((c) => (
        <section key={c.id} className="form-column card">
          <p className="h3">{c.name}</p>
          <p className="sub">{LABEL[c.status]}</p>
          {c.status === 'menunggu-profil' ? (
            <form className="stack" onSubmit={(e) => {
              const f = read(e)
              saveChild({ ...c, allergies: f.allergies, preferences: f.preferences, dailyBudget: Number(f.budget), status: 'aktif' })
            }}>
              {input('allergies', 'Alergi (tulis "Tidak ada alergi" bila tidak ada)')}
              {input('preferences', 'Preferensi makan')}
              {input('budget', 'Anggaran harian (Rp)', 'number', { min: 1 })}
              <Button type="submit">Aktifkan</Button>
            </form>
          ) : null}
        </section>
      ))}
    </KaderLayout>
  )
}

export function WaliPage() {
  const { state, saveChild } = useStore()
  const { user } = useAuth()
  const mine = state.children.filter((c) => (c.waliEmail ?? (c.id === 'c1' ? 'wali@nuids.test' : '')) === user?.email)
  const record = (c: Child, event: string, patch: Partial<Child>) =>
    saveChild({ ...c, ...patch, consentLog: [`${now()}: ${event}`, ...(c.consentLog ?? [])] })

  return (
    <>
      <AppBar title="Consent dan data anak" back={false} />
      <main className="page">
        {mine.map((c) => (
          <section key={c.id} className="form-column card">
            <p className="h3">{c.name}</p>
            <p className="sub">{LABEL[c.status]}. Data dipakai untuk memantau gizi anak di Posyandu.</p>
            {c.status === 'menunggu-consent' || c.status === 'ditangguhkan' ? (
              <Button onClick={() => record(c, 'Setuju', { status: c.allergies ? 'aktif' : 'menunggu-profil' })}>Setuju</Button>
            ) : (
              <Button variant="danger" onClick={() => window.confirm('Cabut consent?') && record(c, 'Dicabut', { status: 'ditangguhkan' })}>Cabut consent</Button>
            )}
            <Button variant="secondary" disabled={c.deletionRequested}
              onClick={() => window.confirm('Ajukan hapus data?') && record(c, 'Ajukan hapus data', { deletionRequested: true })}>
              {c.deletionRequested ? 'Hapus data diajukan' : 'Ajukan hapus data'}
            </Button>
            {c.consentLog?.map((l) => <p key={l} className="sub">{l}</p>)}
            {state.escalations.filter((x) => x.childId === c.id && x.decision).map((x) => <DecisionView key={x.id} item={x} child={c} />)}
          </section>
        ))}
      </main>
    </>
  )
}
