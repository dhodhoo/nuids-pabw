import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button, Field, Logo } from '../components';
import { useAuth } from './auth';
import { ApiError } from './api';
import { pendaftaranApi } from './endpoints';
import type { PosyanduPublik } from './types';

type Mode = 'klaim' | 'gabung';

// SD-01 tambahan — Pendaftaran Kader mandiri tanpa admin:
// klaim Posyandu baru (langsung aktif) atau ajukan gabung (menunggu ajakan Kader aktif).
export function RegisterKaderPage() {
  const navigate = useNavigate();
  const { muatUlangProfil } = useAuth();
  const [mode, setMode] = useState<Mode>('klaim');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [kataSandi, setKataSandi] = useState('');
  const [nik, setNik] = useState('');
  const [nip, setNip] = useState('');
  const [kontak, setKontak] = useState('');
  const [bukti, setBukti] = useState('');
  const [pernyataan, setPernyataan] = useState(false);

  // Klaim Posyandu
  const [posNama, setPosNama] = useState('');
  const [kodeWilayah, setKodeWilayah] = useState('');
  const [alamat, setAlamat] = useState('');
  const [kelurahan, setKelurahan] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [kota, setKota] = useState('');
  const [puskesmas, setPuskesmas] = useState('');

  // Gabung Posyandu
  const [daftarPos, setDaftarPos] = useState<PosyanduPublik[]>([]);
  const [cariPos, setCariPos] = useState('');
  const [idPosyanduGabung, setIdPosyanduGabung] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState<{ status: string; pesan: string } | null>(null);

  useEffect(() => {
    let aktif = true;
    const t = setTimeout(async () => {
      try {
        const res = await pendaftaranApi.posyandu(cariPos.trim() || undefined);
        if (aktif) setDaftarPos(res.data);
      } catch {
        // daftar Posyandu hanya bantuan; biarkan kosong
      }
    }, 250);
    return () => {
      aktif = false;
      clearTimeout(t);
    };
  }, [cariPos]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (nama.trim().length < 2) return setError('Nama lengkap minimal 2 karakter.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Format email tidak valid.');
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(username.trim())) return setError('Nama pengguna 3–30 karakter (huruf, angka, titik, garis bawah, tanda hubung).');
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(kataSandi)) return setError('Kata sandi minimal 8 karakter dan memuat huruf serta angka.');
    if (!/^\d{16}$/.test(nik)) return setError('NIK harus 16 digit angka.');
    if (!/^\d{18}$/.test(nip)) return setError('NIP harus 18 digit angka.');
    if (!/^[+0-9][0-9\s-]{7,19}$/.test(kontak.trim())) return setError('Nomor HP tidak valid.');
    if (bukti.trim().length < 3) return setError('Nomor SK/surat tugas Kader wajib diisi.');
    if (mode === 'klaim') {
      if (posNama.trim().length < 3) return setError('Nama Posyandu minimal 3 karakter.');
      if (!/^\d{10}$/.test(kodeWilayah)) return setError('Kode wilayah desa/kelurahan harus 10 digit angka.');
      if (kecamatan.trim().length < 2 || kota.trim().length < 2) return setError('Kecamatan dan kota wajib diisi.');
      if (puskesmas.trim().length < 3) return setError('Nama Puskesmas pembina wajib diisi.');
    } else if (!idPosyanduGabung) {
      return setError('Pilih Posyandu yang akan diajukan.');
    }
    if (!pernyataan) return setError('Centang pernyataan bahwa data yang diisi benar.');

    setLoading(true);
    try {
      const res = await pendaftaranApi.daftarKader({
        nama: nama.trim(),
        email: email.trim(),
        username: username.trim().toLowerCase(),
        kataSandi,
        nik,
        nip,
        kontak: kontak.trim(),
        bukti: bukti.trim(),
        mode,
        idPosyanduGabung: mode === 'gabung' ? idPosyanduGabung : undefined,
        posyandu:
          mode === 'klaim'
            ? {
                nama: posNama.trim(),
                kodeWilayah,
                alamat: alamat.trim() || undefined,
                kelurahan: kelurahan.trim() || undefined,
                kecamatan: kecamatan.trim(),
                kota: kota.trim(),
                puskesmas: puskesmas.trim(),
              }
            : undefined,
        pernyataan,
      });
      if (res.status === 'aktif' && res.accessToken) {
        sessionStorage.setItem('nuids_token', res.accessToken);
        sessionStorage.setItem('nuids_user', JSON.stringify(res.user));
        await muatUlangProfil();
        navigate('/kader/posyandu', { replace: true });
        return;
      }
      setSukses({ status: res.status, pesan: res.pesan });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Pendaftaran gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  if (sukses) {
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
            <div className="card stack">
              <div className="row">
                <CheckCircle2 size={26} aria-hidden="true" color="var(--ok-fg)" />
                <div>
                  <h1 className="h2">Pendaftaran Kader terkirim</h1>
                  <p className="sub">Status: Menunggu verifikasi Kader Posyandu</p>
                </div>
              </div>
              <div className="callout callout--info">
                <span className="callout__icon" aria-hidden="true">i</span>
                <span>{sukses.pesan}</span>
              </div>
              <p className="sub">
                Masuk dengan email/nama pengguna dan kata sandi Anda. Kader Posyandu akan mengirim ajakan
                ke email Anda; buka tautan ajakan untuk mengaktifkan akun.
              </p>
              <Link className="btn btn--block" to="/login">
                Ke halaman masuk
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const posTerpilih = daftarPos.find((p) => p.id === idPosyanduGabung);

  return (
    <main className="authpage">
      <section className="authpage__brand" aria-hidden="true">
        <div className="authpage__brandinner">
          <Logo size={56} />
          <h2 className="authpage__title">Nuids</h2>
          <p className="authpage__tagline">
            Pendaftaran Kader Posyandu tanpa admin: klaim Posyandu baru atau ajukan gabung ke Posyandu
            yang sudah memiliki Kader aktif.
          </p>
        </div>
      </section>
      <section className="authpage__panel">
        <div className="authpage__form" style={{ maxWidth: 640 }}>
          <div className="row">
            <Logo />
            <div>
              <h1 className="h1">Daftar sebagai Kader</h1>
              <p className="sub">Lengkapi data untuk verifikasi Posyandu.</p>
            </div>
          </div>

          <form className="stack" onSubmit={handleSubmit} noValidate>
            {error ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>{error}</span>
              </div>
            ) : null}

            <section className="card stack" aria-labelledby="daftar-langkah-1">
            <h2 className="h3 authform-step" id="daftar-langkah-1"><span className="authform-step__num" aria-hidden="true">1</span>Pilih cara mendaftar</h2>
            <div className="segment" role="group" aria-label="Mode pendaftaran">
              <button type="button" className="segment__item" aria-pressed={mode === 'klaim'} onClick={() => setMode('klaim')}>
                Klaim Posyandu baru
              </button>
              <button type="button" className="segment__item" aria-pressed={mode === 'gabung'} onClick={() => setMode('gabung')}>
                Gabung Posyandu terdaftar
              </button>
            </div>
            <div className="callout callout--info">
              <span className="callout__icon" aria-hidden="true"><ShieldCheck size={14} /></span>
              <span>
                {mode === 'klaim'
                  ? 'Klaim pertama: Kader pertama yang mengklaim Posyandu langsung terverifikasi sebagai Kader pemilik klaim. Kader berikutnya bergabung lewat ajakan dari Kader tersebut.'
                  : 'Ajukan gabung: akun menunggu verifikasi. Kader Posyandu yang aktif akan mengirim ajakan ke email Anda untuk mengaktifkan akun.'}
              </span>
            </div>

            </section>

            <section className="card stack" aria-labelledby="daftar-langkah-2">
            <h2 className="h3 authform-step" id="daftar-langkah-2"><span className="authform-step__num" aria-hidden="true">2</span>Data Kader</h2>
            <div className="grid2">
              <Field label="Nama lengkap" htmlFor="kader-nama">
                <input id="kader-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama sesuai SK" />
              </Field>
              <Field label="Email" htmlFor="kader-email">
                <input id="kader-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.test" />
              </Field>
              <Field label="Nama pengguna" htmlFor="kader-username">
                <input id="kader-username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="nama.kader" />
              </Field>
              <Field label="Kata sandi" htmlFor="kader-sandi" helper="Minimal 8 karakter, memuat huruf dan angka.">
                <input id="kader-sandi" type="password" value={kataSandi} onChange={(e) => setKataSandi(e.target.value)} />
              </Field>
              <Field label="NIK" htmlFor="kader-nik" helper="16 digit angka.">
                <input id="kader-nik" value={nik} inputMode="numeric" maxLength={16} onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))} />
              </Field>
              <Field label="NIP" htmlFor="kader-nip" helper="18 digit angka.">
                <input id="kader-nip" value={nip} inputMode="numeric" maxLength={18} onChange={(e) => setNip(e.target.value.replace(/\D/g, ''))} />
              </Field>
              <Field label="Nomor HP" htmlFor="kader-kontak">
                <input id="kader-kontak" type="tel" value={kontak} onChange={(e) => setKontak(e.target.value)} placeholder="08xxxxxxxxxx" />
              </Field>
              <Field label="Nomor SK / surat tugas Kader" htmlFor="kader-bukti">
                <input id="kader-bukti" value={bukti} onChange={(e) => setBukti(e.target.value)} placeholder="Contoh: SK Kader 003/2024" />
              </Field>
            </div>

            </section>

            <section className="card stack" aria-labelledby="daftar-langkah-3">
            {mode === 'klaim' ? (
              <>
                <h2 className="h3 authform-step" id="daftar-langkah-3"><span className="authform-step__num" aria-hidden="true">3</span>Posyandu yang diklaim</h2>
                <div className="grid2">
                  <Field label="Nama Posyandu" htmlFor="pos-nama">
                    <input id="pos-nama" value={posNama} onChange={(e) => setPosNama(e.target.value)} placeholder="Posyandu Melati" />
                  </Field>
                  <Field label="Kode wilayah desa/kelurahan" htmlFor="pos-kode" helper="10 digit angka (kode Kemendagri).">
                    <input id="pos-kode" value={kodeWilayah} inputMode="numeric" maxLength={10} onChange={(e) => setKodeWilayah(e.target.value.replace(/\D/g, ''))} />
                  </Field>
                  <Field label="Kelurahan / desa" htmlFor="pos-kelurahan">
                    <input id="pos-kelurahan" value={kelurahan} onChange={(e) => setKelurahan(e.target.value)} />
                  </Field>
                  <Field label="Kecamatan" htmlFor="pos-kecamatan">
                    <input id="pos-kecamatan" value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} />
                  </Field>
                  <Field label="Kota / kabupaten" htmlFor="pos-kota">
                    <input id="pos-kota" value={kota} onChange={(e) => setKota(e.target.value)} />
                  </Field>
                  <Field label="Puskesmas pembina" htmlFor="pos-puskesmas">
                    <input id="pos-puskesmas" value={puskesmas} onChange={(e) => setPuskesmas(e.target.value)} />
                  </Field>
                </div>
                <Field label="Alamat Posyandu (opsional)" htmlFor="pos-alamat">
                  <input id="pos-alamat" value={alamat} onChange={(e) => setAlamat(e.target.value)} />
                </Field>
              </>
            ) : (
              <>
                <h2 className="h3 authform-step" id="daftar-langkah-3"><span className="authform-step__num" aria-hidden="true">3</span>Pilih Posyandu</h2>
                <Field label="Cari Posyandu" htmlFor="pos-cari">
                  <input id="pos-cari" type="search" value={cariPos} onChange={(e) => setCariPos(e.target.value)} placeholder="Nama, kode wilayah, atau kota" />
                </Field>
                {posTerpilih ? (
                  <div className="callout callout--info">
                    <span className="callout__icon" aria-hidden="true">i</span>
                    <span>
                      Terpilih: <strong>{posTerpilih.nama}</strong>
                      {posTerpilih.kota ? ` · ${posTerpilih.kota}` : ''}
                      {posTerpilih.kodeWilayah ? ` · ${posTerpilih.kodeWilayah}` : ''}
                    </span>
                  </div>
                ) : null}
                <div className="stack" style={{ gap: 8, maxHeight: 260, overflowY: 'auto' }}>
                  {daftarPos.length === 0 ? (
                    <p className="sub">Tidak ada Posyandu yang cocok.</p>
                  ) : (
                    daftarPos.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="card card--clickable"
                        style={{ textAlign: 'left', borderColor: idPosyanduGabung === p.id ? 'var(--primary)' : undefined }}
                        onClick={() => setIdPosyanduGabung(p.id)}
                      >
                        <p className="h3">{p.nama}</p>
                        <p className="sub">
                          {[p.kelurahan, p.kecamatan, p.kota].filter(Boolean).join(' · ') || 'Wilayah belum lengkap'}
                          {p.kodeWilayah ? ` · Kode ${p.kodeWilayah}` : ''}
                        </p>
                        <p className="sub">
                          {p.jumlahKader ? `${p.jumlahKader} Kader aktif` : 'Belum ada Kader aktif'}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}

            </section>

            <section className="card stack" aria-labelledby="daftar-langkah-4">
            <h2 className="h3 authform-step" id="daftar-langkah-4"><span className="authform-step__num" aria-hidden="true">4</span>Pernyataan & kirim</h2>
            <label className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
              <input type="checkbox" checked={pernyataan} onChange={(e) => setPernyataan(e.target.checked)} />
              <span className="body-sm">
                Saya menyatakan data yang saya isi benar dan saya adalah Kader Posyandu yang sah.
              </span>
            </label>

            <Button type="submit" block loading={loading} loadingLabel="Mengirim pendaftaran…">
              {mode === 'klaim' ? 'Klaim Posyandu & daftar' : 'Kirim pendaftaran Kader'}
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
