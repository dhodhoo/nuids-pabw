import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn, UserRound, Stethoscope, HeartHandshake, Ruler, ShieldCheck, TriangleAlert } from 'lucide-react';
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
        {/* hiasan: kurva pertumbuhan dengan pita "zona normal" */}
        <svg className="authpage__deco" viewBox="0 0 600 240" preserveAspectRatio="none">
          <path d="M0 200 C 90 120, 170 100, 260 70 S 420 45, 600 20 L600 60 C 420 85, 350 105, 260 130 S 90 170, 0 230 Z" fill="rgb(255 255 255 / .10)" />
          <path d="M0 200 C 90 120, 170 100, 260 70 S 420 45, 600 20" fill="none" stroke="rgb(255 255 255 / .55)" strokeWidth="3" strokeLinecap="round" />
          <path d="M0 170 C 90 95, 170 75, 260 45 S 420 20, 600 -5" fill="none" stroke="rgb(255 255 255 / .30)" strokeWidth="1.5" strokeDasharray="6 5" />
          <path d="M0 230 C 90 165, 170 125, 260 95 S 420 70, 600 45" fill="none" stroke="rgb(255 255 255 / .30)" strokeWidth="1.5" strokeDasharray="6 5" />
          {[
            [60, 168],
            [150, 112],
            [240, 76],
            [330, 56],
            [420, 42],
            [510, 30],
          ].map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="5" fill="#fff" stroke="#1D4ED8" strokeWidth="2" />
          ))}
        </svg>
        <div className="authpage__brandinner">
          <Logo size={56} />
          <h2 className="authpage__title">Nuids</h2>
          <p className="authpage__tagline">
            Pemantauan pertumbuhan &amp; gizi anak Posyandu — dari penimbangan, skrining z-score, eskalasi
            Konsulen, hingga rekomendasi gizi yang terverifikasi.
          </p>
          <ul className="authpage__features">
            <li>
              <span className="authpage__feature-icon">
                <Ruler size={18} aria-hidden="true" />
              </span>
              <span>
                <strong>Pencatatan cepat di Posyandu</strong>
                Berat &amp; tinggi badan langsung dihitung dengan standar z-score WHO.
              </span>
            </li>
            <li>
              <span className="authpage__feature-icon">
                <ShieldCheck size={18} aria-hidden="true" />
              </span>
              <span>
                <strong>Eskalasi ke Konsulen</strong>
                Kasus gizi kurang tertangani lebih awal, lengkap dengan dokumen rujukan.
              </span>
            </li>
            <li>
              <span className="authpage__feature-icon">
                <HeartHandshake size={18} aria-hidden="true" />
              </span>
              <span>
                <strong>Orang tua ikut memantau</strong>
                Grafik, riwayat, dan saran gizi anak selalu di tangan wali.
              </span>
            </li>
          </ul>
        </div>
      </section>

      <section className="authpage__panel">
        <div className="authpage__form">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <Logo size={44} />
            <div>
              <h1 className="h1">Masuk ke Nuids</h1>
              <p className="sub">Gunakan akun Kader, Konsulen, atau Orang Tua/Wali.</p>
            </div>
          </div>

          <form className="card stack" onSubmit={handleSubmit} noValidate>
            {error ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">
                  <TriangleAlert size={14} strokeWidth={2.4} />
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
                autoCapitalize="none"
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
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ flex: 1, minWidth: 0 }}
                />
                <button
                  type="button"
                  className="iconbtn"
                  aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={lihat}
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

            <div className="stack" style={{ gap: 10 }}>
              <div className="authpage__divider">
                <span>Atau masuk cepat dengan akun demo</span>
              </div>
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

            <div className="stack" style={{ gap: 10 }}>
              <p className="sub" style={{ textAlign: 'center' }}>
                Belum punya akun?
              </p>
              <div className="authpage__links">
                <Link className="btn btn--secondary btn--sm" to="/daftar-kader">
                  <UserRound size={16} aria-hidden="true" /> Daftar sebagai Kader
                </Link>
                <Link className="btn btn--secondary btn--sm" to="/daftar-konsulen">
                  <Stethoscope size={16} aria-hidden="true" /> Daftar sebagai Konsulen
                </Link>
              </div>
              <p className="authpage__note">
                Akun Orang Tua/Wali dibuat melalui undangan email dari Kader Posyandu.
              </p>
            </div>
          </form>

          <p className="authpage__note">Nuids · Kelompok 7 · Universitas Telkom</p>
        </div>
      </section>
    </main>
  );
}
