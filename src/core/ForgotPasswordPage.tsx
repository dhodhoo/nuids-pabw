import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Button, Field, Logo } from '../components';
import { api } from './api';

interface LupaResponse {
  ok: boolean;
  tokenDemo?: string;
}

// Lupa kata sandi (SD-01): minta tautan pemulihan 15 menit via surel/HP.
export function ForgotPasswordPage() {
  const [identitas, setIdentitas] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [terkirim, setTerkirim] = useState(false);
  const [tokenDemo, setTokenDemo] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!identitas.trim()) {
      setError('Masukkan nomor HP atau email yang terdaftar.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api<LupaResponse>('/auth/lupa-kata-sandi', {
        method: 'POST',
        body: { identitas: identitas.trim() },
      });
      setTokenDemo(res.tokenDemo ?? null);
      setTerkirim(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim tautan pemulihan.');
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
          <h1 className="h1">Lupa kata sandi</h1>
          <p className="sub">
            Masukkan email atau nomor HP yang terdaftar. Kami akan mengirim tautan pemulihan yang berlaku 15
            menit.
          </p>

          {terkirim ? (
            <div className="card stack">
              <div className="row">
                <CheckCircle2 size={22} aria-hidden="true" color="var(--ok-fg)" />
                <div>
                  <h2 className="h2">Tautan pemulihan dikirim</h2>
                  <p className="sub">Berlaku 15 menit dan hanya dapat dipakai sekali.</p>
                </div>
              </div>
              {tokenDemo ? (
                <div className="callout callout--warn">
                  <span className="callout__icon" aria-hidden="true">
                    !
                  </span>
                  <span>
                    Email belum dikonfigurasi di lingkungan demo.{' '}
                    <Link className="link" to={`/reset-kata-sandi?token=${encodeURIComponent(tokenDemo)}`}>
                      Buka tautan reset (mode demo)
                    </Link>
                  </span>
                </div>
              ) : null}
              <Link className="btn btn--secondary btn--block" to="/login">
                Kembali ke masuk
              </Link>
            </div>
          ) : (
            <form className="card stack" onSubmit={handleSubmit} noValidate>
              {error ? (
                <div className="callout callout--danger" role="alert">
                  <span className="callout__icon" aria-hidden="true">
                    !
                  </span>
                  <span>{error}</span>
                </div>
              ) : null}
              <Field label="Nomor HP atau surel" htmlFor="lupa-identitas">
                <input
                  id="lupa-identitas"
                  type="text"
                  placeholder="nama@email.test"
                  value={identitas}
                  onChange={(e) => setIdentitas(e.target.value)}
                />
              </Field>
              <Button type="submit" block loading={loading} loadingLabel="Mengirim…">
                Kirim tautan pemulihan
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
