import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  CalendarClock,
  KeyRound,
  LogOut,
  Moon,
  RefreshCw,
  Save,
  ShieldCheck,
  Sun,
  UserRound,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppLayout, Button, Field, Skeleton, StatusBadge, Toast } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError, simpanSesi } from '../../../core/api';
import { akunApi, anakApi, konsulenApi, pendaftaranApi } from '../../../core/endpoints';
import { kaderNav, konsulenNav, waliNav } from '../../../core/navigation';
import { formatTanggalJam, formatTanggalPanjang } from '../../../core/format';
import type { PanelKaderResponse, PanelKonsulenResponse, RingkasanKader } from '../../../core/types';
import { ridhoApi } from '../api';

const POLA_KONTAK = /^[+0-9][0-9\s-]{7,19}$/;
const POLA_SANDI = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

type PeranPengaturan = 'kader' | 'konsulen' | 'orang_tua';

interface Props {
  peran?: PeranPengaturan;
}

const META: Record<PeranPengaturan, { roleLabel: string; userMeta: string }> = {
  kader: { roleLabel: 'Kader Posyandu', userMeta: 'Kader' },
  konsulen: { roleLabel: 'Konsulen', userMeta: 'Konsulen' },
  orang_tua: { roleLabel: 'Orang Tua/Wali', userMeta: 'Orang Tua/Wali' },
};

// Halaman pengaturan untuk Kader, Konsulen, dan Orang Tua/Wali:
// profil akun, kata sandi, data profil peran, tampilan (tema), dan sinkronisasi/koneksi server.
export function SettingsPage({ peran = 'kader' }: Props) {
  const { user, muatUlangProfil, keluar } = useAuth();
  const navigate = useNavigate();

  const [panelKader, setPanelKader] = useState<PanelKaderResponse | null>(null);
  const [panelKonsulen, setPanelKonsulen] = useState<PanelKonsulenResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Profil akun
  const [nama, setNama] = useState('');
  const [kontak, setKontak] = useState('');
  const [prosesAkun, setProsesAkun] = useState(false);
  const [galatAkun, setGalatAkun] = useState('');

  // Kata sandi
  const [sandiLama, setSandiLama] = useState('');
  const [sandiBaru, setSandiBaru] = useState('');
  const [sandiUlang, setSandiUlang] = useState('');
  const [prosesSandi, setProsesSandi] = useState(false);
  const [galatSandi, setGalatSandi] = useState('');

  // Profil Posyandu (Kader)
  const [alamat, setAlamat] = useState('');
  const [kelurahan, setKelurahan] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [kota, setKota] = useState('');
  const [puskesmas, setPuskesmas] = useState('');
  const [prosesPos, setProsesPos] = useState(false);
  const [galatPos, setGalatPos] = useState('');

  // Tampilan
  const [gelap, setGelap] = useState(document.documentElement.dataset.theme === 'dark');

  // Sinkronisasi
  const [online, setOnline] = useState(navigator.onLine);
  const [sinkron, setSinkron] = useState(false);
  const [galatSinkron, setGalatSinkron] = useState('');
  const [terakhirSinkron, setTerakhirSinkron] = useState<string | null>(null);
  const [ringkasan, setRingkasan] = useState<RingkasanKader | null>(null);
  const [infoServer, setInfoServer] = useState<string | null>(null);

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (peran === 'kader') {
        const res = await pendaftaranApi.panelKader();
        setPanelKader(res);
        const p = res.posyandu;
        if (p) {
          setAlamat(p.alamat ?? '');
          setKelurahan(p.kelurahan ?? '');
          setKecamatan(p.kecamatan ?? '');
          setKota(p.kota ?? '');
          setPuskesmas(p.puskesmas ?? '');
        }
      } else if (peran === 'konsulen') {
        setPanelKonsulen(await pendaftaranApi.panelKonsulen());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat pengaturan.');
    } finally {
      setLoading(false);
    }
  }, [peran]);

  useEffect(() => {
    void muat();
  }, [muat]);

  useEffect(() => {
    setNama(user?.nama ?? '');
    setKontak(user?.kontak ?? '');
  }, [user]);

  useEffect(() => {
    const naik = () => setOnline(true);
    const turun = () => setOnline(false);
    const tema = () => setGelap(document.documentElement.dataset.theme === 'dark');
    window.addEventListener('online', naik);
    window.addEventListener('offline', turun);
    window.addEventListener('nuids:tema', tema);
    return () => {
      window.removeEventListener('online', naik);
      window.removeEventListener('offline', turun);
      window.removeEventListener('nuids:tema', tema);
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  async function simpanAkun(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalatAkun('');
    if (nama.trim().length < 2) {
      setGalatAkun('Nama minimal 2 karakter.');
      return;
    }
    if (kontak.trim() && !POLA_KONTAK.test(kontak.trim())) {
      setGalatAkun('Nomor HP tidak valid (contoh: 08xxxxxxxxxx).');
      return;
    }
    setProsesAkun(true);
    try {
      await akunApi.ubahProfil({ nama: nama.trim(), kontak: kontak.trim() || undefined });
      await muatUlangProfil();
      setToast('Profil akun disimpan.');
    } catch (err) {
      setGalatAkun(err instanceof ApiError ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setProsesAkun(false);
    }
  }

  async function simpanSandi(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalatSandi('');
    if (!sandiLama) {
      setGalatSandi('Kata sandi lama wajib diisi.');
      return;
    }
    if (!POLA_SANDI.test(sandiBaru)) {
      setGalatSandi('Kata sandi baru minimal 8 karakter dan memuat huruf serta angka.');
      return;
    }
    if (sandiBaru !== sandiUlang) {
      setGalatSandi('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    if (sandiBaru === sandiLama) {
      setGalatSandi('Kata sandi baru harus berbeda dari kata sandi lama.');
      return;
    }
    setProsesSandi(true);
    try {
      const res = await akunApi.ubahKataSandi({ kataSandiLama: sandiLama, kataSandiBaru: sandiBaru });
      simpanSesi(res.accessToken, res.user);
      await muatUlangProfil();
      setSandiLama('');
      setSandiBaru('');
      setSandiUlang('');
      setToast('Kata sandi berhasil diubah. Sesi lain telah dikeluarkan.');
    } catch (err) {
      setGalatSandi(err instanceof ApiError ? err.message : 'Gagal mengubah kata sandi.');
    } finally {
      setProsesSandi(false);
    }
  }

  async function simpanPosyandu(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalatPos('');
    if (kecamatan.trim().length < 2 || kota.trim().length < 2) {
      setGalatPos('Kecamatan dan kota wajib diisi.');
      return;
    }
    if (puskesmas.trim().length < 3) {
      setGalatPos('Nama Puskesmas pembina wajib diisi.');
      return;
    }
    setProsesPos(true);
    try {
      await akunApi.ubahPosyandu({
        alamat: alamat.trim(),
        kelurahan: kelurahan.trim(),
        kecamatan: kecamatan.trim(),
        kota: kota.trim(),
        puskesmas: puskesmas.trim(),
      });
      setToast('Profil Posyandu disimpan.');
      await muat();
    } catch (err) {
      setGalatPos(err instanceof ApiError ? err.message : 'Gagal menyimpan profil Posyandu.');
    } finally {
      setProsesPos(false);
    }
  }

  function ubahTema(gelapBaru: boolean) {
    setGelap(gelapBaru);
    document.documentElement.dataset.theme = gelapBaru ? 'dark' : '';
    try {
      localStorage.setItem('nuids_tema', gelapBaru ? 'gelap' : 'terang');
    } catch {
      // preferensi tema opsional
    }
    window.dispatchEvent(new Event('nuids:tema'));
  }

  async function sinkronkan() {
    setGalatSinkron('');
    setSinkron(true);
    try {
      if (peran === 'kader') {
        const [ring, panelBaru] = await Promise.all([ridhoApi.ringkasanKader(), pendaftaranApi.panelKader()]);
        setRingkasan(ring.ringkasan);
        setPanelKader(panelBaru);
        setInfoServer(`Server terjangkau. ${ring.ringkasan.totalAnak} anak terdaftar di Posyandu Anda.`);
        setToast(`Data tersinkron. ${ring.ringkasan.totalAnak} anak terdaftar di Posyandu Anda.`);
      } else if (peran === 'konsulen') {
        const [panelBaru, laporan] = await Promise.all([pendaftaranApi.panelKonsulen(), konsulenApi.laporan()]);
        setPanelKonsulen(panelBaru);
        setInfoServer(`Server terjangkau. ${laporan.totalAnak} anak terdaftar di Posyandu binaan Anda.`);
        setToast(`Data tersinkron. ${laporan.totalAnak} anak terdaftar di Posyandu binaan Anda.`);
      } else {
        const res = await anakApi.daftar();
        setInfoServer(`Server terjangkau. ${res.data.length} anak terhubung ke akun Anda.`);
        setToast(`Data tersinkron. ${res.data.length} anak terhubung ke akun Anda.`);
      }
      const waktu = new Date().toISOString();
      setTerakhirSinkron(waktu);
      try {
        localStorage.setItem('nuids_sinkron_terakhir', waktu);
      } catch {
        // penyimpanan lokal opsional
      }
    } catch (err) {
      setGalatSinkron(err instanceof Error ? err.message : 'Server tidak terjangkau.');
    } finally {
      setSinkron(false);
    }
  }

  useEffect(() => {
    try {
      const tersimpan = localStorage.getItem('nuids_sinkron_terakhir');
      if (tersimpan) setTerakhirSinkron(tersimpan);
    } catch {
      // abaikan
    }
  }, []);

  async function keluarAkun() {
    await keluar();
    navigate('/login', { replace: true });
  }

  const posyandu = panelKader?.posyandu;
  const konsulen = panelKonsulen?.konsulen ?? null;
  const meta = META[peran];
  const nav = peran === 'kader' ? kaderNav : peran === 'konsulen' ? konsulenNav : waliNav;
  const userMeta =
    peran === 'kader'
      ? user?.namaPosyandu
        ? `Kader · ${user.namaPosyandu}`
        : 'Kader'
      : peran === 'konsulen'
        ? user?.nomorSip
          ? `Konsulen · ${user.nomorSip}`
          : 'Konsulen'
        : 'Orang Tua/Wali';

  return (
    <AppLayout
      title="Pengaturan"
      roleLabel={meta.roleLabel}
      nav={nav}
      userName={user?.nama ?? 'Pengguna'}
      userMeta={userMeta}
      back={false}
    >
      <div className="stack" style={{ maxWidth: 860 }}>
        <div>
          <h1 className="h1">Pengaturan</h1>
          <p className="sub">Kelola profil akun, tampilan, dan sinkronisasi data.</p>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        {loading && !panelKader && !panelKonsulen ? <Skeleton height={160} /> : null}

        {/* Profil akun */}
        <section className="card stack">
          <div className="row">
            <UserRound size={20} aria-hidden="true" color="var(--primary)" />
            <h2 className="h3">Profil akun</h2>
          </div>
          <form className="stack" onSubmit={simpanAkun} noValidate>
            <div className="grid2">
              <Field label="Nama lengkap" htmlFor="set-nama" error={galatAkun || undefined}>
                <input id="set-nama" value={nama} onChange={(e) => setNama(e.target.value)} />
              </Field>
              <Field label="Nomor HP" htmlFor="set-kontak" helper="Dipakai untuk pemulihan akun.">
                <input id="set-kontak" type="tel" value={kontak} onChange={(e) => setKontak(e.target.value)} placeholder="08xxxxxxxxxx" />
              </Field>
              <Field label="Email" htmlFor="set-email">
                <input id="set-email" value={user?.email ?? ''} readOnly disabled />
              </Field>
              <Field label="Nama pengguna" htmlFor="set-username">
                <input id="set-username" value={user?.username ?? ''} readOnly disabled />
              </Field>
              {peran === 'kader' ? (
                <>
                  <Field label="NIP" htmlFor="set-nip">
                    <input id="set-nip" value={user?.nip ?? '-'} readOnly disabled />
                  </Field>
                  <Field label="Posyandu" htmlFor="set-posyandu">
                    <input id="set-posyandu" value={user?.namaPosyandu ?? '-'} readOnly disabled />
                  </Field>
                </>
              ) : null}
              {peran === 'konsulen' ? (
                <>
                  <Field label="Nomor SIP" htmlFor="set-sip">
                    <input id="set-sip" value={konsulen?.nomorSip ?? user?.nomorSip ?? '-'} readOnly disabled />
                  </Field>
                  <Field label="Posyandu aktif" htmlFor="set-posyandu">
                    <input id="set-posyandu" value={konsulen?.namaPosyandu ?? user?.namaPosyandu ?? '-'} readOnly disabled />
                  </Field>
                </>
              ) : null}
            </div>
            <div>
              <Button type="submit" loading={prosesAkun} loadingLabel="Menyimpan…">
                <Save size={16} aria-hidden="true" /> Simpan profil
              </Button>
            </div>
          </form>
        </section>

        {/* Profil Posyandu (Kader) */}
        {peran === 'kader' ? (
          <section className="card stack">
            <div className="row row--between">
              <div className="row">
                <Building2 size={20} aria-hidden="true" color="var(--primary)" />
                <h2 className="h3">Profil Posyandu</h2>
              </div>
              {posyandu ? (
                <StatusBadge label={posyandu.terverifikasi ? 'Terverifikasi' : 'Belum terverifikasi'} status={posyandu.terverifikasi ? 'ok' : 'warn'} size="sm" />
              ) : null}
            </div>
            {posyandu ? (
              <>
                <div className="stack" style={{ gap: 6 }}>
                  <div className="row row--between">
                    <span className="sub">Nama Posyandu</span>
                    <span>{posyandu.nama}</span>
                  </div>
                  <div className="row row--between">
                    <span className="sub">Kode wilayah</span>
                    <span>{posyandu.kodeWilayah ?? '-'}</span>
                  </div>
                  <div className="row row--between">
                    <span className="sub">Diklaim</span>
                    <span>{posyandu.diklaimPada ? formatTanggalPanjang(posyandu.diklaimPada) : '-'}</span>
                  </div>
                </div>
                <form className="stack" onSubmit={simpanPosyandu} noValidate>
                  <div className="grid2">
                    <Field label="Alamat" htmlFor="pos-alamat-set">
                      <input id="pos-alamat-set" value={alamat} onChange={(e) => setAlamat(e.target.value)} />
                    </Field>
                    <Field label="Kelurahan / desa" htmlFor="pos-kelurahan-set">
                      <input id="pos-kelurahan-set" value={kelurahan} onChange={(e) => setKelurahan(e.target.value)} />
                    </Field>
                    <Field label="Kecamatan" htmlFor="pos-kecamatan-set" error={galatPos || undefined}>
                      <input id="pos-kecamatan-set" value={kecamatan} onChange={(e) => setKecamatan(e.target.value)} />
                    </Field>
                    <Field label="Kota / kabupaten" htmlFor="pos-kota-set">
                      <input id="pos-kota-set" value={kota} onChange={(e) => setKota(e.target.value)} />
                    </Field>
                    <Field label="Puskesmas pembina" htmlFor="pos-puskesmas-set">
                      <input id="pos-puskesmas-set" value={puskesmas} onChange={(e) => setPuskesmas(e.target.value)} />
                    </Field>
                  </div>
                  <div>
                    <Button type="submit" loading={prosesPos} loadingLabel="Menyimpan…">
                      <Save size={16} aria-hidden="true" /> Simpan profil Posyandu
                    </Button>
                  </div>
                </form>
              </>
            ) : (
              <p className="sub">Akun Kader belum terhubung ke Posyandu.</p>
            )}
          </section>
        ) : null}

        {/* Profil Konsulen */}
        {peran === 'konsulen' ? (
          <section className="card stack">
            <div className="row row--between">
              <div className="row">
                <ShieldCheck size={20} aria-hidden="true" color="var(--primary)" />
                <h2 className="h3">Profil Konsulen</h2>
              </div>
              {konsulen ? (
                <StatusBadge label={konsulen.status === 'terverifikasi' ? 'Terverifikasi' : 'Menunggu verifikasi'} status={konsulen.status === 'terverifikasi' ? 'ok' : 'warn'} size="sm" />
              ) : null}
            </div>
            {konsulen ? (
              <div className="stack" style={{ gap: 6 }}>
                <div className="row row--between">
                  <span className="sub">Nomor SIP</span>
                  <span>{konsulen.nomorSip ?? '-'}</span>
                </div>
                <div className="row row--between">
                  <span className="sub">Nomor STR</span>
                  <span>{konsulen.nomorStr ?? '-'}</span>
                </div>
                <div className="row row--between">
                  <span className="sub">Masa berlaku SIP</span>
                  <span>{konsulen.masaBerlakuSip ? formatTanggalPanjang(konsulen.masaBerlakuSip) : '-'}</span>
                </div>
                <div className="row row--between">
                  <span className="sub">Spesialisasi</span>
                  <span>{konsulen.spesialisasi ?? '-'}</span>
                </div>
                <div className="row row--between">
                  <span className="sub">Institusi</span>
                  <span>{konsulen.institusi ?? '-'}</span>
                </div>
              </div>
            ) : (
              <p className="sub">Data Konsulen tidak ditemukan.</p>
            )}
            <p className="sub">Data SIP/STR ditinjau Kader saat Anda mengajukan tautan Posyandu.</p>
          </section>
        ) : null}

        {/* Keamanan */}
        <section className="card stack">
          <div className="row">
            <KeyRound size={20} aria-hidden="true" color="var(--primary)" />
            <h2 className="h3">Keamanan akun</h2>
          </div>
          <form className="stack" onSubmit={simpanSandi} noValidate>
            <div className="grid2">
              <Field label="Kata sandi lama" htmlFor="set-sandi-lama">
                <input id="set-sandi-lama" type="password" autoComplete="current-password" value={sandiLama} onChange={(e) => setSandiLama(e.target.value)} />
              </Field>
              <div />
              <Field label="Kata sandi baru" htmlFor="set-sandi-baru" helper="Minimal 8 karakter, memuat huruf dan angka.">
                <input id="set-sandi-baru" type="password" autoComplete="new-password" value={sandiBaru} onChange={(e) => setSandiBaru(e.target.value)} />
              </Field>
              <Field label="Ulangi kata sandi baru" htmlFor="set-sandi-ulang" error={galatSandi || undefined}>
                <input id="set-sandi-ulang" type="password" autoComplete="new-password" value={sandiUlang} onChange={(e) => setSandiUlang(e.target.value)} />
              </Field>
            </div>
            <div>
              <Button type="submit" variant="secondary" loading={prosesSandi} loadingLabel="Menyimpan…">
                <KeyRound size={16} aria-hidden="true" /> Ubah kata sandi
              </Button>
            </div>
          </form>
        </section>

        {/* Tampilan */}
        <section className="card stack">
          <div className="row">
            {gelap ? <Moon size={20} aria-hidden="true" color="var(--primary)" /> : <Sun size={20} aria-hidden="true" color="var(--primary)" />}
            <h2 className="h3">Tampilan</h2>
          </div>
          <p className="sub">Pilih tema tampilan Nuids. Preferensi disimpan di perangkat ini.</p>
          <div className="segment" role="group" aria-label="Tema tampilan">
            <button type="button" className="segment__item" aria-pressed={!gelap} onClick={() => ubahTema(false)}>
              <Sun size={16} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: 6 }} /> Terang
            </button>
            <button type="button" className="segment__item" aria-pressed={gelap} onClick={() => ubahTema(true)}>
              <Moon size={16} aria-hidden="true" style={{ verticalAlign: '-3px', marginRight: 6 }} /> Gelap
            </button>
          </div>
        </section>

        {/* Sinkronisasi */}
        <section className="card stack">
          <div className="row row--between">
            <div className="row">
              {online ? <Wifi size={20} aria-hidden="true" color="var(--success-fg)" /> : <WifiOff size={20} aria-hidden="true" color="var(--danger-fg)" />}
              <h2 className="h3">Sinkronisasi &amp; koneksi</h2>
            </div>
            <StatusBadge label={online ? 'Online' : 'Offline'} status={online ? 'ok' : 'danger'} size="sm" />
          </div>
          <p className="sub">
            Data langsung dikirim ke server saat disimpan. Aplikasi tidak menyimpan antrean offline, jadi
            pastikan perangkat terhubung ke internet sebelum menyimpan data.
          </p>
          {!online ? (
            <div className="alertbanner" role="alert">
              <strong>Sedang offline</strong>
              <span>Anda tetap dapat melihat halaman ini, tetapi data tidak bisa dimuat atau disimpan.</span>
            </div>
          ) : null}
          {peran === 'kader' && ringkasan ? (
            <div className="stats stats--4">
              <div className="stat">
                <span className="stat__value">{ringkasan.totalAnak}</span>
                <span className="stat__label">Anak terdaftar</span>
              </div>
              <div className="stat">
                <span className="stat__value">{ringkasan.menungguConsent}</span>
                <span className="stat__label">Menunggu consent</span>
              </div>
              <div className="stat">
                <span className="stat__value">{ringkasan.belumDiukurHariIni}</span>
                <span className="stat__label">Belum diukur hari ini</span>
              </div>
              <div className="stat">
                <span className="stat__value">{ringkasan.perluTindakLanjut}</span>
                <span className="stat__label">Perlu tindak lanjut</span>
              </div>
            </div>
          ) : null}
          {galatSinkron ? (
            <div className="callout callout--danger" role="alert">
              <span className="callout__icon" aria-hidden="true">!</span>
              <span>{galatSinkron}</span>
            </div>
          ) : null}
          <div className="row row--between">
            <Button onClick={() => void sinkronkan()} loading={sinkron} loadingLabel="Menyinkronkan…" disabled={!online}>
              <RefreshCw size={16} aria-hidden="true" /> Sinkronkan data sekarang
            </Button>
            {terakhirSinkron ? <span className="sub">Terakhir sinkron {formatTanggalJam(terakhirSinkron)}</span> : null}
          </div>
          {infoServer ? (
            <div className="callout callout--info">
              <span className="callout__icon" aria-hidden="true">i</span>
              <span>{infoServer}</span>
            </div>
          ) : null}
        </section>

        {/* Pintasan */}
        <section className="card stack">
          <h2 className="h3">Pintasan</h2>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            {peran === 'kader' ? (
              <>
                <Button variant="secondary" size="sm" onClick={() => navigate('/kader/reminder')}>
                  <CalendarClock size={16} aria-hidden="true" /> Reminder kunjungan
                </Button>
                <Button variant="secondary" size="sm" onClick={() => navigate('/kader/posyandu')}>
                  <Building2 size={16} aria-hidden="true" /> Posyandu &amp; verifikasi
                </Button>
              </>
            ) : null}
            {peran === 'konsulen' ? (
              <>
                <Button variant="secondary" size="sm" onClick={() => navigate('/konsulen/tinjauan')}>
                  <ShieldCheck size={16} aria-hidden="true" /> Tinjauan kasus
                </Button>
                <Button variant="secondary" size="sm" onClick={() => navigate('/konsulen/posyandu')}>
                  <Building2 size={16} aria-hidden="true" /> Tautan Posyandu
                </Button>
              </>
            ) : null}
            {peran === 'orang_tua' ? (
              <>
                <Button variant="secondary" size="sm" onClick={() => navigate('/wali/consent')}>
                  <ShieldCheck size={16} aria-hidden="true" /> Consent &amp; hak data
                </Button>
                <Button variant="secondary" size="sm" onClick={() => navigate('/wali/saran')}>
                  <UserRound size={16} aria-hidden="true" /> Saran gizi
                </Button>
              </>
            ) : null}
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                navigate(
                  peran === 'kader'
                    ? '/kader/notifikasi'
                    : peran === 'konsulen'
                      ? '/konsulen/notifikasi'
                      : '/wali/notifikasi',
                )
              }
            >
              <Bell size={16} aria-hidden="true" /> Notifikasi
            </Button>
          </div>
        </section>

        <section className="card stack">
          <h2 className="h3">Sesi</h2>
          <p className="sub">Keluar akan mencabut sesi ini di server.</p>
          <div>
            <Button variant="danger" onClick={() => void keluarAkun()}>
              <LogOut size={16} aria-hidden="true" /> Keluar dari akun
            </Button>
          </div>
        </section>
      </div>

      {toast ? <Toast message={toast} onDone={() => setToast('')} /> : null}
    </AppLayout>
  );
}
