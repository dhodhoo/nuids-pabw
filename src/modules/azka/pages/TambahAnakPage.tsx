import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AppLayout, Button, Field, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { anakApi, kaderWaliApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import { hariIniIso } from '../../../core/format';
import type { TambahAnakResult, WaliAkunRingkas } from '../../../core/types';

// SD-02 / UC-02 — Kader menambah anak dan menautkan akun wali yang sudah terdaftar.
export function TambahAnakPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>('L');
  const [namaIbu, setNamaIbu] = useState('');
  const [waliList, setWaliList] = useState<WaliAkunRingkas[]>([]);
  const [loadingWali, setLoadingWali] = useState(true);
  const [galatWali, setGalatWali] = useState('');
  const [idWali, setIdWali] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasil, setHasil] = useState<TambahAnakResult | null>(null);

  const hariIni = hariIniIso();
  const waliTerpilih = waliList.find((w) => w.id === idWali) ?? null;

  useEffect(() => {
    let aktif = true;
    setLoadingWali(true);
    setGalatWali('');
    kaderWaliApi
      .daftar()
      .then((res) => {
        if (aktif) setWaliList(res.data);
      })
      .catch((err) => {
        if (aktif) setGalatWali(err instanceof Error ? err.message : 'Gagal memuat akun wali.');
      })
      .finally(() => {
        if (aktif) setLoadingWali(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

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
    if (!idWali) {
      setError('Pilih akun wali terlebih dahulu. Buat akun wali bila belum ada.');
      return;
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
        wali: { idWali },
      });
      setHasil(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menyimpan data anak.');
    } finally {
      setLoading(false);
    }
  }

  if (hasil) {
    const waliAktif = hasil.wali.statusAktivasi === 'aktif';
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
              {waliAktif
                ? <>Wali <strong>{hasil.wali.nama}</strong> ({hasil.wali.email}) sudah memiliki akun aktif dan menerima notifikasi permintaan persetujuan. Data lengkap anak terkunci sampai wali memberikan consent.</>
                : <>Anak ditautkan ke akun wali <strong>{hasil.wali.nama}</strong> ({hasil.wali.email}). Akun wali masih berstatus <strong>Menunggu aktivasi</strong>; permintaan consent akan tampil setelah wali mengaktifkan akun dan masuk.</>}
            </span>
          </div>
          {!waliAktif ? (
            <div className="callout callout--warn">
              <span className="callout__icon" aria-hidden="true">!</span>
              <span>
                Undangan aktivasi sudah dikirim saat akun wali dibuat. Bila undangan kedaluwarsa, kirim ulang
                dari halaman{' '}
                <Link className="link" to="/kader/wali">
                  Akun wali
                </Link>
                .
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
          <div className="row row--between">
            <h2 className="h3">Akun wali</h2>
            <Link className="link body-sm" to="/kader/wali/tambah">
              + Tambah akun wali
            </Link>
          </div>
          <p className="sub">
            Pilih akun wali yang sudah terdaftar di {user?.namaPosyandu ?? 'Posyandu'}. Akun wali dibuat
            terpisah melalui halaman Akun wali.
          </p>

          {loadingWali ? (
            <Skeleton height={56} />
          ) : galatWali ? (
            <div className="callout callout--danger" role="alert">
              <span className="callout__icon" aria-hidden="true">!</span>
              <span>{galatWali}</span>
            </div>
          ) : waliList.length === 0 ? (
            <>
              <div className="callout callout--warn">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>
                  Belum ada akun wali di {user?.namaPosyandu ?? 'Posyandu'}. Buat akun wali terlebih
                  dahulu sebelum mendaftarkan anak.
                </span>
              </div>
              <Link className="btn btn--secondary" to="/kader/wali/tambah">
                Tambah akun wali
              </Link>
            </>
          ) : (
            <>
              <Field label="Wali" htmlFor="wali-pilih" helper="Akun wali dapat langsung ditautkan meski masih menunggu aktivasi.">
                <select
                  id="wali-pilih"
                  value={idWali}
                  onChange={(e) => setIdWali(e.target.value)}
                  style={{ width: '100%', border: 0, background: 'transparent', padding: '12px 14px', font: 'inherit' }}
                >
                  <option value="">— Pilih akun wali —</option>
                  {waliList.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.nama} · {w.email} ({w.statusAkun === 'aktif' ? 'Aktif' : 'Menunggu aktivasi'})
                    </option>
                  ))}
                </select>
              </Field>
              {waliTerpilih ? (
                <div className="callout callout--info">
                  <span className="callout__icon" aria-hidden="true">i</span>
                  <span>
                    Wali <strong>{waliTerpilih.nama}</strong> ({waliTerpilih.email}) ·{' '}
                    {waliTerpilih.statusAkun === 'aktif'
                      ? 'akun aktif — akan menerima notifikasi permintaan persetujuan.'
                      : 'akun menunggu aktivasi — undangan aktivasi sudah dikirim saat akun dibuat.'}{' '}
                    Anak berstatus <strong>Menunggu Consent</strong> sampai wali menyetujui pengolahan data.
                  </span>
                </div>
              ) : (
                <div className="callout callout--info">
                  <span className="callout__icon" aria-hidden="true">i</span>
                  <span>
                    Anak ditautkan ke akun wali dan berstatus <strong>Menunggu Consent</strong> sampai
                    wali menyetujui pengolahan data.
                  </span>
                </div>
              )}
            </>
          )}
        </section>

        <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
          <Button type="submit" loading={loading} loadingLabel="Menyimpan…" disabled={waliList.length === 0}>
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
