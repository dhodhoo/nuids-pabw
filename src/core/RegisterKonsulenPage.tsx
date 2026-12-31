import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Button, Field, Logo } from '../components';
import { useAuth } from './auth';
import { ApiError } from './api';
import { pendaftaranApi } from './endpoints';

// SD-01 tambahan — Pendaftaran Konsulen mandiri: isi data SIP/STR untuk verifikasi,
// lalu ajukan tautan ke Posyandu yang disetujui Kader.
export function RegisterKonsulenPage() {
  const navigate = useNavigate();
  const { muatUlangProfil } = useAuth();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [kataSandi, setKataSandi] = useState('');
  const [kontak, setKontak] = useState('');
  const [nik, setNik] = useState('');
  const [nomorSip, setNomorSip] = useState('');
  const [nomorStr, setNomorStr] = useState('');
  const [masaBerlakuSip, setMasaBerlakuSip] = useState('');
  const [spesialisasi, setSpesialisasi] = useState('');
  const [institusi, setInstitusi] = useState('');
  const [bukti, setBukti] = useState('');
  const [pernyataan, setPernyataan] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (nama.trim().length < 2) return setError('Nama lengkap minimal 2 karakter.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Format email tidak valid.');
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(username.trim())) return setError('Nama pengguna 3–30 karakter (huruf, angka, titik, garis bawah, tanda hubung).');
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(kataSandi)) return setError('Kata sandi minimal 8 karakter dan memuat huruf serta angka.');
    if (!/^[+0-9][0-9\s-]{7,19}$/.test(kontak.trim())) return setError('Nomor HP tidak valid.');
    if (nik && !/^\d{16}$/.test(nik)) return setError('NIK harus 16 digit angka.');
    if (nomorSip.trim().length < 4) return setError('Nomor SIP wajib diisi.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(masaBerlakuSip)) return setError('Masa berlaku SIP wajib diisi.');
    if (spesialisasi.trim().length < 3) return setError('Spesialisasi wajib diisi.');
    if (institusi.trim().length < 3) return setError('Institusi wajib diisi.');
    if (!pernyataan) return setError('Centang pernyataan bahwa data yang diisi benar.');
    setLoading(true);
    try {
      const res = await pendaftaranApi.daftarKonsulen({
        nama: nama.trim(),
        email: email.trim(),
        username: username.trim().toLowerCase(),
        kataSandi,
        kontak: kontak.trim(),
        nik: nik || undefined,
        nomorSip: nomorSip.trim(),
        nomorStr: nomorStr.trim() || undefined,
        masaBerlakuSip,
        spesialisasi: spesialisasi.trim(),
        institusi: institusi.trim(),
        bukti: bukti.trim() || undefined,
        pernyataan,
      });
      sessionStorage.setItem('nuids_token', res.accessToken);
      sessionStorage.setItem('nuids_user', JSON.stringify(res.user));
      await muatUlangProfil();
      navigate('/konsulen/posyandu', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Pendaftaran gagal. Coba lagi.');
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
            Konsulen mendaftar mandiri dengan nomor SIP/STR, lalu mengajukan tautan memakai kode Posyandu
            yang diberikan Kader. Kader Posyandu yang menyetujui tautan tersebut.
          </p>
        </div>
      </section>
      <section className="authpage__panel">
        <div className="authpage__form" style={{ maxWidth: 640 }}>
          <div className="row">
            <Logo />
            <div>
              <h1 className="h1">Daftar sebagai Konsulen</h1>
              <p className="sub">Lengkapi data verifikasi praktik.</p>
            </div>
          </div>
          <form className="stack" onSubmit={handleSubmit} noValidate>
            {error ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>{error}</span>
              </div>
            ) : null}
            <div className="callout callout--info">
              <span className="callout__icon" aria-hidden="true"><ShieldCheck size={14} /></span>
              <span>
                Setelah mendaftar, ajukan tautan dengan kode Posyandu dari Kader. Kader Posyandu
                memverifikasi nomor SIP/STR dan menyetujui tautan; setelah disetujui Anda dapat mengakses
                data Posyandu tersebut.
              </span>
            </div>

            <section className="card stack" aria-labelledby="konsulen-langkah-1">
            <h2 className="h3 authform-step" id="konsulen-langkah-1"><span className="authform-step__num" aria-hidden="true">1</span>Data akun</h2>
            <div className="grid2">
              <Field label="Nama lengkap (dengan gelar)" htmlFor="kons-nama">
                <input id="kons-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="dr. Nama, Sp.A" />
              </Field>
              <Field label="Email" htmlFor="kons-email">
                <input id="kons-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.test" />
              </Field>
              <Field label="Nama pengguna" htmlFor="kons-username">
                <input id="kons-username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="nama.konsulen" />
              </Field>
              <Field label="Kata sandi" htmlFor="kons-sandi" helper="Minimal 8 karakter, memuat huruf dan angka.">
                <input id="kons-sandi" type="password" value={kataSandi} onChange={(e) => setKataSandi(e.target.value)} />
              </Field>
              <Field label="Nomor HP" htmlFor="kons-kontak">
                <input id="kons-kontak" type="tel" value={kontak} onChange={(e) => setKontak(e.target.value)} placeholder="08xxxxxxxxxx" />
              </Field>
              <Field label="NIK (opsional)" htmlFor="kons-nik" helper="16 digit angka.">
                <input id="kons-nik" value={nik} inputMode="numeric" maxLength={16} onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))} />
              </Field>
            </div>
            </section>

            <section className="card stack" aria-labelledby="konsulen-langkah-2">
            <h2 className="h3 authform-step" id="konsulen-langkah-2"><span className="authform-step__num" aria-hidden="true">2</span>Data izin praktik</h2>
            <div className="grid2">
              <Field label="Nomor SIP" htmlFor="kons-sip" helper="Sesuai Surat Izin Praktik.">
                <input id="kons-sip" value={nomorSip} onChange={(e) => setNomorSip(e.target.value)} placeholder="SIP 1309" />
              </Field>
              <Field label="Masa berlaku SIP" htmlFor="kons-masa">
                <input id="kons-masa" type="date" value={masaBerlakuSip} onChange={(e) => setMasaBerlakuSip(e.target.value)} />
              </Field>
              <Field label="Nomor STR (opsional)" htmlFor="kons-str">
                <input id="kons-str" value={nomorStr} onChange={(e) => setNomorStr(e.target.value)} placeholder="STR 1309" />
              </Field>
              <Field label="Spesialisasi" htmlFor="kons-spesialisasi">
                <input id="kons-spesialisasi" value={spesialisasi} onChange={(e) => setSpesialisasi(e.target.value)} placeholder="Dokter Spesialis Anak" />
              </Field>
              <Field label="Institusi / tempat praktik" htmlFor="kons-institusi">
                <input id="kons-institusi" value={institusi} onChange={(e) => setInstitusi(e.target.value)} placeholder="RSUD / Puskesmas" />
              </Field>
              <Field label="Bukti / catatan verifikasi (opsional)" htmlFor="kons-bukti">
                <input id="kons-bukti" value={bukti} onChange={(e) => setBukti(e.target.value)} placeholder="Nomor STR/SIP terverifikasi" />
              </Field>
            </div>
            </section>

            <section className="card stack" aria-labelledby="konsulen-langkah-3">
            <h2 className="h3 authform-step" id="konsulen-langkah-3"><span className="authform-step__num" aria-hidden="true">3</span>Pernyataan & kirim</h2>
            <label className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
              <input type="checkbox" checked={pernyataan} onChange={(e) => setPernyataan(e.target.checked)} />
              <span className="body-sm">
                Saya menyatakan data SIP/STR yang saya isi benar dan saya adalah Konsulen yang sah.
              </span>
            </label>
            <Button type="submit" block loading={loading} loadingLabel="Mengirim pendaftaran…">
              Daftar sebagai Konsulen
            </Button>
            <Link className="btn btn--secondary btn--block" to="/login">
              Sudah punya akun? Masuk
            </Link>
            </section>
          </form>
        </div>
      </section>
    </main>
  );
}
