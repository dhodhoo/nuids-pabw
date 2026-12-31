import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, MailPlus } from 'lucide-react';
import { AppLayout, Button, Field, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { kaderWaliApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import { formatTanggalJam } from '../../../core/format';
import type { TambahWaliResult } from '../../../core/types';

// SD-02 / UC-02 — Kader membuat akun wali terpisah dari data anak.
export function TambahWaliPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [kontak, setKontak] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasil, setHasil] = useState<TambahWaliResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (nama.trim().length < 2) {
      setError('Nama wali minimal 2 karakter.');
      return;
    }
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(username.trim())) {
      setError('Nama pengguna wali 3–30 karakter (huruf, angka, titik, garis bawah, tanda hubung).');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Email wali wajib diisi dengan format valid.');
      return;
    }
    if (!/^[+0-9][0-9\s-]{7,19}$/.test(kontak.trim())) {
      setError('Nomor HP wali wajib diisi dengan format valid (mis. 08xxxxxxxxxx).');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await kaderWaliApi.tambah({
        nama: nama.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        kontak: kontak.trim(),
      });
      setHasil(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membuat akun wali.');
    } finally {
      setLoading(false);
    }
  }

  if (hasil) {
    return (
      <AppLayout
        title="Akun wali terdaftar"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
        back="/kader/wali"
      >
        <div className="card stack" style={{ maxWidth: 560 }}>
          <div className="row">
            <CheckCircle2 size={26} aria-hidden="true" color="var(--ok-fg)" />
            <div>
              <h1 className="h2">Akun wali terdaftar</h1>
              <p className="sub">
                {hasil.nama} · {hasil.email}
              </p>
            </div>
          </div>
          <div>
            <StatusBadge label="Menunggu aktivasi" status="warn" />
          </div>
          <div className="callout callout--info">
            <span className="callout__icon" aria-hidden="true">i</span>
            <span>
              Undangan aktivasi dikirim ke email wali <strong>{hasil.email}</strong>. Wali menyetel kata
              sandi melalui tautan tersebut. Setelah akun aktif, Anda dapat menautkan anak ke wali ini
              melalui menu <strong>Tambah anak</strong>.
            </span>
          </div>
          <div className="callout callout--warn">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>
              Nama pengguna: <strong>{hasil.username}</strong> · berlaku sampai{' '}
              {formatTanggalJam(hasil.undangan.kedaluwarsa)}.{' '}
              {hasil.undangan.tautanDemo ? (
                <>
                  Email masih mock —{' '}
                  <a className="link" href={hasil.undangan.tautanDemo} target="_blank" rel="noreferrer">
                    buka tautan aktivasi
                  </a>
                  .
                </>
              ) : (
                'Wali membuka tautan aktivasi di email untuk menyetel kata sandi.'
              )}
            </span>
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <Button onClick={() => navigate('/kader/wali')}>Kembali ke daftar wali</Button>
            <Button variant="secondary" onClick={() => navigate('/kader/anak/tambah')}>
              Tambah anak &amp; tautkan wali
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Tambah akun wali"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back="/kader/wali"
    >
      <form className="stack" onSubmit={handleSubmit} noValidate style={{ maxWidth: 640 }}>
        <div>
          <h1 className="h1">Tambah akun wali</h1>
          <p className="sub">
            Buat akun wali di {user?.namaPosyandu ?? 'Posyandu'} dan kirim undangan aktivasi. Data anak
            ditautkan setelah akun wali terdaftar.
          </p>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        <section className="card stack">
          <h2 className="h3">Data akun wali</h2>
          <Field label="Nama wali" htmlFor="wali-nama">
            <input id="wali-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama lengkap wali" />
          </Field>
          <Field label="Nama pengguna wali" htmlFor="wali-username" helper="Dipakai wali untuk masuk (3–30 karakter).">
            <input id="wali-username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="sari.wali" />
          </Field>
          <Field label="Email wali" htmlFor="wali-email">
            <input id="wali-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="wali@email.test" />
          </Field>
          <Field label="Nomor HP wali" htmlFor="wali-kontak" helper="Dipakai untuk pemulihan akun.">
            <input id="wali-kontak" type="tel" value={kontak} onChange={(e) => setKontak(e.target.value)} placeholder="08xxxxxxxxxx" />
          </Field>
          <div className="callout callout--info">
            <span className="callout__icon" aria-hidden="true">i</span>
            <span>
              Sistem mengirim undangan aktivasi ke email wali. Setelah wali menyetel kata sandi, akun
              berstatus <strong>Aktif</strong> dan siap ditautkan ke data anak.
            </span>
          </div>
        </section>

        <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
          <Button type="submit" loading={loading} loadingLabel="Mengirim undangan…">
            <MailPlus size={16} aria-hidden="true" /> Buat akun &amp; kirim undangan
          </Button>
          <Link className="btn btn--secondary" to="/kader/wali">
            Batal
          </Link>
        </div>
      </form>
    </AppLayout>
  );
}
