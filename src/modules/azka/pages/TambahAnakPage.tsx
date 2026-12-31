import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AppLayout, Button, Field, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { anakApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import { hariIniIso } from '../../../core/format';
import type { TambahAnakResult } from '../../../core/types';

// SD-02 / UC-02 — Kader menambah anak + akun wali + permintaan consent.
export function TambahAnakPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>('L');
  const [namaIbu, setNamaIbu] = useState('');
  const [modeWali, setModeWali] = useState<'baru' | 'ada'>('baru');
  const [waliNama, setWaliNama] = useState('');
  const [waliUsername, setWaliUsername] = useState('');
  const [waliEmail, setWaliEmail] = useState('');
  const [waliKontak, setWaliKontak] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasil, setHasil] = useState<TambahAnakResult | null>(null);

  const hariIni = hariIniIso();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const n = nama.trim();
    const k = nik.trim();
    if (n.length < 2) {
      setError('Nama anak minimal 2 karakter.');
      return;
    }
    if (!/^\d{16}$/.test(k)) {
      setError('NIK anak harus 16 digit angka sesuai kartu keluarga.');
      return;
    }
    if (!tanggalLahir || tanggalLahir > hariIni) {
      setError('Tanggal lahir wajib diisi dan tidak boleh melewati hari ini.');
      return;
    }
    if (!waliEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(waliEmail.trim())) {
      setError('Email wali wajib diisi dengan format valid.');
      return;
    }
    if (modeWali === 'baru') {
      if (waliNama.trim().length < 2) {
        setError('Nama wali wajib diisi untuk akun wali baru.');
        return;
      }
      if (!/^[a-zA-Z0-9._-]{3,30}$/.test(waliUsername.trim())) {
        setError('Nama pengguna wali 3–30 karakter (huruf, angka, titik, garis bawah, tanda hubung).');
        return;
      }
      if (!/^[+0-9][0-9\s-]{7,19}$/.test(waliKontak.trim())) {
        setError('Nomor HP wali wajib diisi dengan format valid (mis. 08xxxxxxxxxx).');
        return;
      }
    }
    setError('');
    setLoading(true);
    try {
      const res = await anakApi.tambah({
        nama: n,
        nik: k,
        tanggalLahir,
        jenisKelamin,
        namaIbu: namaIbu.trim() || undefined,
        wali: {
          mode: modeWali,
          nama: modeWali === 'baru' ? waliNama.trim() : undefined,
          username: modeWali === 'baru' ? waliUsername.trim().toLowerCase() : undefined,
          email: waliEmail.trim(),
          kontak: modeWali === 'baru' ? waliKontak.trim() : undefined,
        },
      });
      setHasil(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyimpan data anak.');
    } finally {
      setLoading(false);
    }
  }

  if (hasil) {
    return (
      <AppLayout
        title="Anak terdaftar"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
        back="/kader/anak"
      >
        <div className="card stack" style={{ maxWidth: 560 }}>
          <div className="row">
            <CheckCircle2 size={26} aria-hidden="true" color="var(--ok-fg)" />
            <div>
              <h1 className="h2">Data anak terdaftar</h1>
              <p className="sub">
                {hasil.anak.nama} · {hasil.anak.umur}
              </p>
            </div>
          </div>
          <div>
            <StatusBadge label="Menunggu Consent" status="warn" />
          </div>
          <div className="callout callout--info">
            <span className="callout__icon" aria-hidden="true">i</span>
            <span>
              {hasil.wali.dibuatBaru
                ? <>Undangan aktivasi dikirim ke email wali <strong>{hasil.wali.email}</strong>. Wali menyetel kata sandi dan menyetujui pengolahan data melalui tautan tersebut. Data lengkap anak terkunci sampai consent aktif.</>
                : <>Wali <strong>{hasil.wali.nama}</strong> ({hasil.wali.email}) sudah memiliki akun aktif dan menerima notifikasi permintaan persetujuan. Data lengkap anak terkunci sampai wali memberikan consent.</>}
            </span>
          </div>
          {hasil.wali.dibuatBaru ? (
            <div className="callout callout--warn">
              <span className="callout__icon" aria-hidden="true">!</span>
              <span>
                Akun wali: <strong>{hasil.wali.username}</strong> · {hasil.wali.email} · status{' '}
                <strong>Menunggu aktivasi</strong>.{' '}
                {hasil.wali.undangan?.tautanDemo ? (
                  <>
                    Email masih mock —{' '}
                    <a className="link" href={hasil.wali.undangan.tautanDemo} target="_blank" rel="noreferrer">
                      buka tautan aktivasi
                    </a>
                    .
                  </>
                ) : (
                  'Wali membuka tautan aktivasi di email untuk menyetel kata sandi.'
                )}
              </span>
            </div>
          ) : null}
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <Button onClick={() => navigate('/kader/anak')}>Kembali ke daftar anak</Button>
            <Button variant="secondary" onClick={() => navigate(`/kader/anak/${hasil.anak.id}`)}>
              Buka detail anak
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Tambah anak"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back="/kader/anak"
    >
      <form className="stack" onSubmit={handleSubmit} noValidate style={{ maxWidth: 640 }}>
        <div>
          <h1 className="h1">Tambah anak</h1>
          <p className="sub">Daftarkan anak baru di {user?.namaPosyandu ?? 'Posyandu'} dan kirim permintaan consent ke wali.</p>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        <section className="card stack">
          <h2 className="h3">Data anak</h2>
          <Field label="Nama anak" htmlFor="anak-nama">
            <input id="anak-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Aisyah Putri" />
          </Field>
          <Field label="NIK" htmlFor="anak-nik" helper="16 digit sesuai kartu keluarga.">
            <input
              id="anak-nik"
              value={nik}
              inputMode="numeric"
              maxLength={16}
              onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
              placeholder="3273010101200001"
            />
          </Field>
          <div className="grid2">
            <Field label="Tanggal lahir" htmlFor="anak-lahir">
              <input id="anak-lahir" type="date" max={hariIni} value={tanggalLahir} onChange={(e) => setTanggalLahir(e.target.value)} />
            </Field>
            <div className="field">
              <span className="field__label">Jenis kelamin</span>
              <div className="row" style={{ gap: 16, minHeight: 48 }}>
                <label className="row" style={{ gap: 6 }}>
                  <input type="radio" name="jk" checked={jenisKelamin === 'L'} onChange={() => setJenisKelamin('L')} />
                  Laki-laki
                </label>
                <label className="row" style={{ gap: 6 }}>
                  <input type="radio" name="jk" checked={jenisKelamin === 'P'} onChange={() => setJenisKelamin('P')} />
                  Perempuan
                </label>
              </div>
            </div>
          </div>
          <Field label="Nama ibu (opsional)" htmlFor="anak-ibu">
            <input id="anak-ibu" value={namaIbu} onChange={(e) => setNamaIbu(e.target.value)} placeholder="Nama ibu kandung" />
          </Field>
        </section>

        <section className="card stack">
          <h2 className="h3">Akun wali</h2>
          <div className="segment" role="group" aria-label="Pilihan akun wali">
            <button
              type="button"
              className="segment__item"
              aria-pressed={modeWali === 'baru'}
              onClick={() => setModeWali('baru')}
            >
              Buat akun wali baru
            </button>
            <button
              type="button"
              className="segment__item"
              aria-pressed={modeWali === 'ada'}
              onClick={() => setModeWali('ada')}
            >
              Wali sudah punya akun
            </button>
          </div>
          {modeWali === 'baru' ? (
            <>
              <Field label="Nama wali" htmlFor="wali-nama">
                <input id="wali-nama" value={waliNama} onChange={(e) => setWaliNama(e.target.value)} placeholder="Nama lengkap wali" />
              </Field>
              <Field label="Nama pengguna wali" htmlFor="wali-username" helper="Dipakai wali untuk masuk (3–30 karakter).">
                <input id="wali-username" value={waliUsername} onChange={(e) => setWaliUsername(e.target.value)} placeholder="sari.wali" />
              </Field>
            </>
          ) : null}
          <Field label="Email wali" htmlFor="wali-email">
            <input
              id="wali-email"
              type="email"
              value={waliEmail}
              onChange={(e) => setWaliEmail(e.target.value)}
              placeholder="wali@email.test"
            />
          </Field>
          {modeWali === 'baru' ? (
            <Field label="Nomor HP wali" htmlFor="wali-kontak" helper="Dipakai untuk pemulihan akun.">
              <input id="wali-kontak" type="tel" value={waliKontak} onChange={(e) => setWaliKontak(e.target.value)} placeholder="08xxxxxxxxxx" />
            </Field>
          ) : null}
          <div className="callout callout--info">
            <span className="callout__icon" aria-hidden="true">i</span>
            <span>
              {modeWali === 'baru'
                ? 'Sistem mengirim undangan aktivasi ke email wali. Wali menyetel kata sandi lalu menyetujui pengolahan data; anak berstatus Menunggu Consent sampai consent aktif.'
                : 'Akun wali yang sudah aktif langsung ditautkan dan menerima notifikasi permintaan persetujuan.'}
            </span>
          </div>
        </section>

        <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
          <Button type="submit" loading={loading} loadingLabel="Menyimpan…">
            Simpan &amp; kirim permintaan consent
          </Button>
          <Link className="btn btn--secondary" to="/kader/anak">
            Batal
          </Link>
        </div>
      </form>
    </AppLayout>
  );
}
