import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireAuth, homeUntuk, useAuth } from './core/auth'
import { LoginPage } from './core/LoginPage'
import { ForgotPasswordPage } from './core/ForgotPasswordPage'
import { ResetPasswordPage } from './core/ResetPasswordPage'
import { RegisterKaderPage } from './core/RegisterKaderPage'
import { RegisterKonsulenPage } from './core/RegisterKonsulenPage'
import { AktivasiWaliPage } from './core/AktivasiWaliPage'
import { TerimaAjakanPage } from './core/TerimaAjakanPage'
import { appRoutes } from './core/registry'
import type { SessionUser } from './core/api'

function RootRedirect() {
  const { user, siap } = useAuth()
  if (!siap) return null
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={homeUntuk(user)} replace />
}

function peranUntukPath(path: string): SessionUser['peran'][] | undefined {
  if (path.startsWith('/kader')) return ['kader']
  if (path.startsWith('/konsulen')) return ['konsulen']
  if (path.startsWith('/wali')) return ['orang_tua']
  return undefined
}

// File ini milik integrator. Semua route modul sudah digabung di core/registry.ts.
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/lupa-kata-sandi" element={<ForgotPasswordPage />} />
        <Route path="/reset-kata-sandi" element={<ResetPasswordPage />} />
        <Route path="/daftar-kader" element={<RegisterKaderPage />} />
        <Route path="/daftar-konsulen" element={<RegisterKonsulenPage />} />
        <Route path="/aktivasi" element={<AktivasiWaliPage />} />
        <Route
          path="/terima-ajakan"
          element={
            <RequireAuth peran={['kader']}>
              <TerimaAjakanPage />
            </RequireAuth>
          }
        />
        <Route path="/" element={<RootRedirect />} />
        {appRoutes.map((route) => {
          const peran = peranUntukPath(route.path)
          return (
            <Route
              key={route.path}
              path={route.path}
              element={<RequireAuth peran={peran}>{route.element}</RequireAuth>}
            />
          )
        })}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
