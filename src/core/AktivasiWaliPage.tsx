import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, KeyRound, TriangleAlert } from 'lucide-react';
import { Button, Field, Skeleton, Logo } from '../components';
import { ApiError } from './api';
import { pendaftaranApi } from './endpoints';
import type { InfoAktivasi } from './types';

// Aktivasi akun wali dari tautan undangan Kader: setel kata sandi lalu langsung
// diarahkan ke halaman persetujuan consent.
export function AktivasiWaliPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [info, setInfo] = useState<InfoAktivasi | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galatInfo, setGalatInfo] = useState('');
  const [sandi, setSandi] = useState('');
  const [ulang, setUlang] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState(false);

  const muat = useCallback(async () => {
    if (!token) {
      setGalatInfo('Tautan aktivasi tidak lengkap.');
      setMemuat(false);
      return;
    }
    setMemuat(true);
    setGalatInfo('');
    try {
      setInfo(await pendaftaranApi.infoAktivasi(token));
    } catch (err) {
      setGalatInfo(err instanceof Error ? err.message : 'Tautan aktivasi tidak valid.');
    } finally {
      setMemuat(false);
    }
  }, [token]);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(sandi)) {
      setError('Kata sandi minimal 8 karakter dan memuat huruf serta angka.');
      return;
    }
    if (sandi !== ulang) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await pendaftaranApi.aktivasi(token, sandi);
      sessionStorage.setItem('nuids_token', res.accessToken);
      sessionStorage.setItem('nuids_user', JSON.stringify(res.user));
      setSukses(true);
      window.location.assign(
        res.idAnak ? `/wali/consent?anak=${encodeURIComponent(res.idAnak)}` : '/wali',
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Aktivasi gagal. Coba lagi.');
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
        <div className="authpage__form" style={{ maxWidth: 520 }}>
          <h1 className="h1">Aktivasi akun wali</h1>
          <p className="sub">
            Atur kata sandi Anda. Setelah aktif, Anda dapat menyetujui pengolahan data anak yang
            ditautkan oleh Kader Posyandu.
          </p>

          {memuat ? <Skeleton height={180} /> : null}

          {!memuat && galatInfo ? (
            <div className="card stack">
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true"><TriangleAlert size={14} /></span>
                <span>{galatInfo}</span>
              </div>
              <p className="sub">
                Minta Kader Posyandu mengirim ulang undangan, lalu buka tautan terbaru dari email Anda.
              </p>
              <Link className="btn btn--secondary btn--block" to="/login">
                Kembali ke masuk
              </Link>
            </div>
          ) : null}

          {!memuat && info ? (
            <form className="card stack" onSubmit={handleSubmit} noValidate>
              {sukses ? (
                <div className="callout callout--info">
                  <span className="callout__icon" aria-hidden="true"><CheckCircle2 size={14} /></span>
                  <span>
                    Akun aktif.{' '}
                    {info.namaAnak
                      ? 'Mengalihkan ke halaman persetujuan data…'
                      : 'Mengalihkan ke beranda wali…'}
                  </span>
                </div>
              ) : null}
              <div className="stack" style={{ gap: 4 }}>
                <p className="h3">{info.namaAnak ?? 'Akun wali'}</p>
                <p className="sub">{info.namaPosyandu}</p>
                <p className="sub">
                  Wali: {info.nama} · {info.email} · nama pengguna <code>{info.username}</code>
                </p>
                {!info.namaAnak ? (
                  <p className="sub">
                    Belum ada anak yang ditautkan. Kader Posyandu dapat menautkan data anak setelah akun
                    ini aktif.
                  </p>
                ) : null}
              </div>
              {error ? (
                <div className="callout callout--danger" role="alert">
                  <span className="callout__icon" aria-hidden="true">!</span>
                  <span>{error}</span>
                </div>
              ) : null}
              <Field label="Kata sandi baru" htmlFor="aktivasi-sandi" helper="Minimal 8 karakter, memuat huruf dan angka.">
                <input id="aktivasi-sandi" type="password" autoComplete="new-password" value={sandi} onChange={(e) => setSandi(e.target.value)} />
              </Field>
              <Field label="Ulangi kata sandi" htmlFor="aktivasi-ulang">
                <input id="aktivasi-ulang" type="password" autoComplete="new-password" value={ulang} onChange={(e) => setUlang(e.target.value)} />
              </Field>
              <Button type="submit" block loading={loading} loadingLabel="Mengaktifkan…">
                <KeyRound size={16} aria-hidden="true" />{' '}
                {info.namaAnak ? 'Aktifkan akun & lanjut consent' : 'Aktifkan akun'}
              </Button>
              <Link className="btn btn--secondary btn--block" to="/login">
                Kembali ke masuk
              </Link>
            </form>
          ) : null}
        </div>
      </section>
    </main>
  );
}
