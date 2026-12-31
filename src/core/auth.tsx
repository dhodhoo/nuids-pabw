import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { api, ambilToken, ambilUserTersimpan, hapusSesi, simpanSesi } from './api';
import type { SessionUser } from './api';

interface AuthValue {
  user: SessionUser | null;
  siap: boolean;
  masuk: (identitas: string, password: string) => Promise<void>;
  keluar: () => Promise<void>;
  muatUlangProfil: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => (ambilToken() ? ambilUserTersimpan() : null));
  const [siap, setSiap] = useState(false);

  // Verifikasi token tersimpan ke /auth/me saat halaman pertama dibuka.
  useEffect(() => {
    let aktif = true;
    async function cek() {
      if (!ambilToken()) {
        setSiap(true);
        return;
      }
      try {
        const profil = await api<SessionUser>('/auth/me');
        if (aktif) {
          setUser(profil);
          const token = ambilToken();
          if (token) simpanSesi(token, profil);
        }
      } catch {
        hapusSesi();
        if (aktif) setUser(null);
      } finally {
        if (aktif) setSiap(true);
      }
    }
    cek();
    return () => {
      aktif = false;
    };
  }, []);

  // Sesi kedaluwarsa (401 dari API) → bersihkan dan arahkan ke login.
  useEffect(() => {
    function sesiHabis() {
      hapusSesi();
      setUser(null);
    }
    window.addEventListener('nuids:sesi-habis', sesiHabis);
    return () => window.removeEventListener('nuids:sesi-habis', sesiHabis);
  }, []);

  const masuk = useCallback(async (identitas: string, password: string) => {
    const res = await api<{ accessToken: string; user: SessionUser }>('/auth/login', {
      method: 'POST',
      body: { identitas, password },
    });
    simpanSesi(res.accessToken, res.user);
    setUser(res.user);
  }, []);

  const keluar = useCallback(async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch {
      // tetap hapus sesi lokal walaupun server tidak terjangkau
    }
    hapusSesi();
    setUser(null);
  }, []);

  const muatUlangProfil = useCallback(async () => {
    const profil = await api<SessionUser>('/auth/me');
    setUser(profil);
    const token = ambilToken();
    if (token) simpanSesi(token, profil);
  }, []);

  const value = useMemo(
    () => ({ user, siap, masuk, keluar, muatUlangProfil }),
    [user, siap, masuk, keluar, muatUlangProfil],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}

// Halaman awal per peran; akun yang belum terverifikasi diarahkan ke panel Posyandu.
export function homeUntuk(user: SessionUser): string {
  if (user.peran === 'kader') {
    return user.statusKader && user.statusKader !== 'aktif' ? '/kader/posyandu' : '/kader/antrean';
  }
  if (user.peran === 'konsulen') {
    return !user.idPosyandu || (user.statusKonsulen && user.statusKonsulen !== 'aktif')
      ? '/konsulen/posyandu'
      : '/konsulen/tinjauan';
  }
  return '/wali';
}

export const HOME_PERAN: Record<SessionUser['peran'], string> = {
  kader: '/kader/antrean',
  konsulen: '/konsulen/tinjauan',
  orang_tua: '/wali',
};

// Guard route: wajib login dan (opsional) peran tertentu.
export function RequireAuth({ peran, children }: { peran?: SessionUser['peran'][]; children: ReactNode }) {
  const { user, siap } = useAuth();
  const location = useLocation();

  if (!siap) {
    return (
      <main className="splash" aria-busy="true" aria-live="polite">
        <Logo size={52} />
        <span className="spinner splash__spinner" aria-hidden="true" />
        <p className="sub">Memuat sesi…</p>
      </main>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (peran && !peran.includes(user.peran)) {
    return <Navigate to={homeUntuk(user)} replace />;
  }
  // Akun yang belum terverifikasi/terhubung hanya boleh membuka panel Posyandu.
  const path = location.pathname;
  if (
    user.peran === 'kader' &&
    user.statusKader !== 'aktif' &&
    path !== '/kader/posyandu' &&
    path !== '/terima-ajakan' &&
    path !== '/kader/notifikasi'
  ) {
    return <Navigate to="/kader/posyandu" replace />;
  }
  if (
    user.peran === 'konsulen' &&
    (!user.idPosyandu || user.statusKonsulen !== 'aktif') &&
    path !== '/konsulen/posyandu' &&
    path !== '/konsulen/notifikasi'
  ) {
    return <Navigate to="/konsulen/posyandu" replace />;
  }
  return <>{children}</>;
}
