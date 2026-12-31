import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn, UserRound, Stethoscope, HeartHandshake } from 'lucide-react';
import { Button, Field, Logo } from '../components';
import { homeUntuk, useAuth } from './auth';
import { ApiError } from './api';

// Halaman masuk (SD-01 / UC-01). Mendukung email, nama pengguna, atau NIP.
export function LoginPage() {
  const { user, masuk } = useAuth();
  const location = useLocation();
  const [identitas, setIdentitas] = useState('');
  const [password, setPassword] = useState('');
  const [lihat, setLihat] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState<'kader' | 'konsulen' | 'orang_tua' | ''>('');

  if (user) {
    const tujuan = (location.state as { from?: string } | null)?.from;
    return <Navigate to={tujuan ?? homeUntuk(user)} replace />;
  }

  const AKUN_DEMO: { peran: 'kader' | 'konsulen' | 'orang_tua'; label: string; identitas: string; ikon: typeof UserRound }[] = [
    { peran: 'kader', label: 'Kader', identitas: 'rina.kader', ikon: UserRound },
    { peran: 'konsulen', label: 'Konsulen', identitas: 'ratna.konsulen', ikon: Stethoscope },
    { peran: 'orang_tua', label: 'Orang Tua', identitas: 'wali.aisyah@nuids.test', ikon: HeartHandshake },
  ];

  async function masukDemo(peran: 'kader' | 'konsulen' | 'orang_tua', identitas: string) {
    setError('');
    setLoadingDemo(peran);
    try {
      await masuk(identitas, 'nuids123');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal masuk dengan akun demo. Coba lagi.');
    } finally {
      setLoadingDemo('');
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = identitas.trim();
    if (!id || password.length < 6) {
      setError('Email/nama pengguna dan kata sandi wajib diisi.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await masuk(id, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal masuk. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="authpage">
      <section className="authpage__brand" aria-hidden="true">
        <div className="authpage__brandinner">
          <Logo size={56} />
          <h2 className="authpage__title">Nuids</h2>
          <p className="authpage__tagline">
            Pemantauan pertumbuhan &amp; gizi anak Posyandu — dari penimbangan, skrining z-score, eskalasi
            Konsulen, hingga rekomendasi gizi yang terverifikasi.
          </p>
        </div>
      </section>

      <section className="authpage__panel">
        <div className="authpage__form">
          <div className="row">
            <Logo />
            <div>
              <h1 className="h1">Masuk ke Nuids</h1>
              <p className="sub">Gunakan akun Kader, Konsulen, atau Orang Tua/Wali.</p>
            </div>
          </div>

          <form className="card stack" onSubmit={handleSubmit} noValidate>
            {error ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">
                  !
                </span>
                <span>{error}</span>
              </div>
            ) : null}

            <Field label="Email atau nama pengguna" htmlFor="login-identitas">
              <input
                id="login-identitas"
                name="identitas"
                type="text"
                autoComplete="username"
                placeholder="kader@nuids.test atau rina.kader"
                value={identitas}
                onChange={(e) => setIdentitas(e.target.value)}
              />
            </Field>

            <Field label="Kata sandi" htmlFor="login-password">
              <div className="field__icon" style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                <input
                  id="login-password"
                  name="password"
                  type={lihat ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ flex: 1, minWidth: 0 }}
                />
                <button
                  type="button"
                  className="iconbtn"
                  aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  onClick={() => setLihat((v) => !v)}
                >
                  {lihat ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </Field>

            <div className="row row--between">
              <Link className="link body-sm" to="/lupa-kata-sandi">
                Lupa kata sandi?
              </Link>
            </div>

            <Button type="submit" block loading={loading} loadingLabel="Memeriksa…">
              <LogIn size={18} aria-hidden="true" /> Masuk
            </Button>

            <div className="stack" style={{ gap: 8 }}>
              <p className="sub" style={{ textAlign: 'center' }}>Atau masuk cepat dengan akun demo</p>
              <div className="demo-login" role="group" aria-label="Masuk sebagai akun demo">
                {AKUN_DEMO.map(({ peran, label, identitas, ikon: Ikon }) => (
                  <Button
                    key={peran}
                    variant="secondary"
                    size="sm"
                    block
                    loading={loadingDemo === peran}
                    loadingLabel="Masuk…"
                    disabled={Boolean(loadingDemo) || loading}
                    onClick={() => void masukDemo(peran, identitas)}
                  >
                    <Ikon size={16} aria-hidden="true" /> {label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="stack" style={{ gap: 6 }}>
              <p className="sub" style={{ textAlign: 'center' }}>Belum punya akun?</p>
              <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
                <Link className="link body-sm" to="/daftar-kader">
                  Daftar sebagai Kader
                </Link>
                <Link className="link body-sm" to="/daftar-konsulen">
                  Daftar sebagai Konsulen
                </Link>
              </div>
              <p className="sub" style={{ textAlign: 'center', fontSize: 12 }}>
                Akun Orang Tua/Wali dibuat melalui undangan email dari Kader Posyandu.
              </p>
            </div>
          </form>

          <p className="sub" style={{ textAlign: 'center' }}>
            Nuids · Kelompok 7 · Universitas Telkom
          </p>
        </div>
      </section>
    </main>
  );
}
