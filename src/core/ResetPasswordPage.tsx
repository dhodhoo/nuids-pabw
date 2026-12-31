import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound, TriangleAlert } from 'lucide-react';
import { Button, Field, Logo } from '../components';
import { api } from './api';

// Reset kata sandi dengan token dari tautan pemulihan (berlaku 15 menit, sekali pakai).
export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [sandi, setSandi] = useState('');
  const [ulang, setUlang] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      setError('Tautan pemulihan tidak valid. Minta tautan baru.');
      return;
    }
    if (sandi.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (sandi !== ulang) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await api('/auth/reset-kata-sandi', {
        method: 'POST',
        body: { token, kataSandiBaru: sandi },
      });
      setSukses(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah kata sandi.');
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
          <p className="authpage__tagline">Pemantauan pertumbuhan &amp; gizi anak Posyandu.</p>
        </div>
      </section>
      <section className="authpage__panel">
        <div className="authpage__form">
          <h1 className="h1">Buat kata sandi baru</h1>
          <p className="sub">Tautan pemulihan hanya dapat dipakai sekali dan berlaku 15 menit.</p>

          {sukses ? (
            <div className="card stack">
              <div className="row">
                <KeyRound size={22} aria-hidden="true" color="var(--ok-fg)" />
                <div>
                  <h2 className="h2">Kata sandi berhasil diubah</h2>
                  <p className="sub">Silakan masuk dengan kata sandi baru Anda.</p>
                </div>
              </div>
              <Link className="btn btn--block" to="/login">
                Masuk
              </Link>
            </div>
          ) : (
            <form className="card stack" onSubmit={handleSubmit} noValidate>
              {!token ? (
                <div className="callout callout--danger" role="alert">
                  <span className="callout__icon" aria-hidden="true">
                    <TriangleAlert size={14} />
                  </span>
                  <span>Tautan pemulihan tidak lengkap. Minta tautan baru dari halaman lupa kata sandi.</span>
                </div>
              ) : null}
              <Field label="Kata sandi baru" htmlFor="reset-sandi" helper="Minimal 6 karakter.">
                <input
                  id="reset-sandi"
                  type="password"
                  autoComplete="new-password"
                  value={sandi}
                  onChange={(e) => setSandi(e.target.value)}
                />
              </Field>
              <Field label="Ulangi kata sandi baru" htmlFor="reset-ulang" error={error}>
                <input
                  id="reset-ulang"
                  type="password"
                  autoComplete="new-password"
                  value={ulang}
                  onChange={(e) => setUlang(e.target.value)}
                />
              </Field>
              <Button type="submit" block loading={loading} loadingLabel="Menyimpan…" disabled={!token}>
                Simpan kata sandi
              </Button>
              <Link className="btn btn--secondary btn--block" to="/login">
                Kembali ke masuk
              </Link>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
