// SD-01: autentikasi dan otorisasi per peran (data dummy, tanpa backend).
import { createContext, useContext, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Field } from '../../components/Field'

export type Role = 'kader' | 'wali' | 'konsulen'
export interface Account { email: string; password: string; name: string; role: Role }

const HOME: Record<Role, string> = { kader: '/kader/antrean', wali: '/wali', konsulen: '/konsulen/tinjauan' }
const SEED: Account[] = [
  { email: 'kader@nuids.test', password: 'demo123', name: 'Rina', role: 'kader' },
  { email: 'wali@nuids.test', password: 'demo123', name: 'Sari', role: 'wali' },
  { email: 'konsulen@nuids.test', password: 'demo123', name: 'dr. Ratna Sari', role: 'konsulen' },
]

interface Auth {
  user: Account | null
  accounts: Account[]
  addAccount: (a: Account) => void
  login: (email: string, password: string) => string
  logout: () => void
}
const Ctx = createContext<Auth | null>(null)
export const useAuth = () => useContext(Ctx)!

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState(SEED)
  const [user, setUser] = useState<Account | null>(null)
  const [fail, setFail] = useState({ count: 0, until: 0 })

  function login(email: string, password: string) {
    if (Date.now() < fail.until) return 'Akun dikunci sementara. Coba lagi 5 menit lagi.'
    const found = accounts.find((a) => a.email === email.trim().toLowerCase() && a.password === password)
    if (!found) {
      const count = fail.count + 1
      setFail(count >= 5 ? { count: 0, until: Date.now() + 300000 } : { count, until: 0 })
      return 'Email atau kata sandi tidak cocok.'
    }
    setFail({ count: 0, until: 0 })
    setUser(found)
    return ''
  }

  return (
    <Ctx.Provider value={{ user, accounts, login, logout: () => setUser(null), addAccount: (a) => setAccounts((l) => [...l, a]) }}>
      {children}
    </Ctx.Provider>
  )
}

export function LoginPage() {
  const { user, login } = useAuth()
  const [error, setError] = useState('')
  if (user) return <Navigate to={HOME[user.role]} replace />
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setError(login(String(f.get('email')), String(f.get('password'))))
  }
  return (
    <main className="page">
      <form className="form-column card" onSubmit={submit}>
        <h1 className="h3">Masuk ke Nuids</h1>
        <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" required /></Field>
        <Field label="Kata sandi" htmlFor="password" error={error}>
          <input id="password" name="password" type="password" required />
        </Field>
        <Button type="submit" block>Masuk</Button>
      </form>
    </main>
  )
}

export function RequireRole({ role }: { role: Role }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />
  return (
    <>
      <div className="row row--between" style={{ padding: '8px 16px' }}>
        <span className="sub">{user.name}</span>
        {role === 'kader' ? <Link className="link" to="/kader/consent">Daftarkan anak</Link> : null}
        {role === 'konsulen' ? <Link className="link" to="/konsulen/rujukan">Keputusan rujuk</Link> : null}
        {role === 'konsulen' ? <Link className="link" to="/konsulen/tinjauan">Tinjauan</Link> : null}
        <button type="button" className="link" onClick={() => { logout(); navigate('/login') }}>Keluar</button>
      </div>
      <Outlet />
    </>
  )
}
