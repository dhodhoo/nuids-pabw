import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ClipboardList, MailPlus, Trash2 } from 'lucide-react';
import { AppLayout, Button, ConfirmDialog, Field, Skeleton, StatusBadge, Toast } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { anakApi, kaderWaliApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import {
  formatRupiah,
  formatTanggalIso,
  formatTanggalJam,
  labelStatusAnak,
  labelStatusConsent,
  maskNik,
  statusAnakKeBadge,
  statusConsentKeBadge,
} from '../../../core/format';
import type { AnakDetailResponse, DataConsent, KasusAktif } from '../../../core/types';

// SD-02 / UC-02, UC-03 — Detail anak untuk Kader: profil, consent, riwayat, hapus data.
export function DetailAnakPage() {
  const { childId = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<AnakDetailResponse['data'] | null>(null);
  const [eskalasi, setEskalasi] = useState<KasusAktif | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [alergi, setAlergi] = useState('');
  const [tanpaAlergi, setTanpaAlergi] = useState(false);
  const [preferensi, setPreferensi] = useState('');
  const [anggaran, setAnggaran] = useState('');
  const [simpan, setSimpan] = useState(false);
  const [galatProfil, setGalatProfil] = useState('');
  const [toast, setToast] = useState('');
  const [dialogHapus, setDialogHapus] = useState(false);
  const [hapus, setHapus] = useState(false);
  const [prosesUndangan, setProsesUndangan] = useState('');
  const [undanganDemo, setUndanganDemo] = useState('');
  const [galatUndangan, setGalatUndangan] = useState('');

  const muat = useCallback(async () => {
    if (!childId) return;
    setLoading(true);
    setError('');
    try {
      const res = await anakApi.detail(childId);
      setData(res.data);
      setAlergi(res.data.alergi && res.data.alergi !== 'Tidak ada alergi' ? res.data.alergi : '');
      setTanpaAlergi(res.data.alergi === 'Tidak ada alergi');
      setPreferensi(res.data.preferensi ?? '');
      setAnggaran(res.data.anggaranHarian !== null ? String(res.data.anggaranHarian) : '');
      const dk = await anakApi.detailKader(childId).catch(() => null);
      setEskalasi(dk?.eskalasi ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data anak.');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    void muat();
  }, [muat]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  if (loading && !data) {
    return (
      <AppLayout title="Detail anak" roleLabel="Kader Posyandu" nav={kaderNav} userName={user?.nama} userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'} back="/kader/anak">
        <div className="stack">
          <Skeleton height={120} />
          <Skeleton height={200} />
        </div>
      </AppLayout>
    );
  }

  if (error || !data) {
    return (
      <AppLayout title="Detail anak" roleLabel="Kader Posyandu" nav={kaderNav} userName={user?.nama} back="/kader/anak">
        <div className="callout callout--danger" role="alert">
          <span className="callout__icon" aria-hidden="true">!</span>
          <span>{error || 'Data anak tidak ditemukan.'}</span>
        </div>
        <p style={{ marginTop: 12 }}>
          <Link className="link backlink" to="/kader/anak">← Kembali ke daftar anak</Link>
        </p>
      </AppLayout>
    );
  }

  const consent = data.consent;
  const consentAktif = consent?.status === 'aktif';
  const bisaUbahProfil = consentAktif && data.status !== 'ditangguhkan';
  const kunjunganTerakhir = data.kunjungan[data.kunjungan.length - 1] ?? null;
  const terbaru = kunjunganTerakhir;

  async function simpanProfil() {
    setGalatProfil('');
    const nilaiAlergi = tanpaAlergi ? 'Tidak ada alergi' : alergi.trim();
    if (!nilaiAlergi) {
      setGalatProfil('Isi alergi atau centang "Tidak ada alergi".');
      return;
    }
    if (!preferensi.trim()) {
      setGalatProfil('Preferensi makanan wajib diisi.');
      return;
    }
    const angka = Number(anggaran);
    if (anggaran === '' || Number.isNaN(angka) || angka < 0) {
      setGalatProfil('Anggaran harian wajib diisi dengan angka ≥ 0.');
      return;
    }
    setSimpan(true);
    try {
      await anakApi.ubah(childId, {
        alergi: nilaiAlergi,
        preferensi: preferensi.trim(),
        anggaranHarian: angka,
      });
      setToast('Profil anak disimpan.');
      await muat();
    } catch (err) {
      setGalatProfil(err instanceof ApiError ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSimpan(false);
    }
  }

  async function kirimUlangUndangan() {
    const idWali = data?.waliAkun?.id;
    if (!idWali) {
      setGalatUndangan('Akun wali belum tertaut ke anak ini.');
      return;
    }
    setGalatUndangan('');
    setProsesUndangan('kirim');
    try {
      const res = await kaderWaliApi.kirimUlang(idWali);
      setUndanganDemo(res.tautanDemo ?? '');
      setToast('Undangan aktivasi wali dikirim ulang.');
      await muat();
    } catch (err) {
      setGalatUndangan(err instanceof ApiError ? err.message : 'Gagal mengirim ulang undangan.');
    } finally {
      setProsesUndangan('');
    }
  }

  async function batalkanUndangan() {
    const idWali = data?.waliAkun?.id;
    if (!idWali) {
      setGalatUndangan('Akun wali belum tertaut ke anak ini.');
      return;
    }
    setGalatUndangan('');
    setProsesUndangan('batal');
    try {
      await kaderWaliApi.batalkanUndangan(idWali);
      setUndanganDemo('');
      setToast('Undangan aktivasi dibatalkan.');
      await muat();
    } catch (err) {
      setGalatUndangan(err instanceof ApiError ? err.message : 'Gagal membatalkan undangan.');
    } finally {
      setProsesUndangan('');
    }
  }

  async function prosesHapus() {
    setHapus(true);
    try {
      await anakApi.prosesHapus(childId);
      navigate('/kader/anak', { replace: true });
    } catch (err) {
      setGalatProfil(err instanceof ApiError ? err.message : 'Gagal memproses hapus data.');
      setDialogHapus(false);
    } finally {
      setHapus(false);
    }
  }

  return (
    <AppLayout
      title="Detail anak"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back="/kader/anak"
    >
      <div className="stack">
        <div className="card stack" style={{ gap: 10 }}>
          <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
            <span className="avatar" aria-hidden="true">{data.inisial}</span>
            <div className="grow">
              <h2 className="h2">{data.nama}</h2>
              <p className="sub">
                {data.umur} · {data.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · Ibu {data.namaIbu ?? '-'}
              </p>
            </div>
            <div className="stack" style={{ gap: 6, alignItems: 'flex-end' }}>
              <StatusBadge label={labelStatusAnak(data.status)} status={statusAnakKeBadge(data.status)} size="sm" />
              {terbaru ? (
                <StatusBadge
                  label={terbaru.alertLabel}
                  status={terbaru.alert === 'konsultasi' ? 'danger' : terbaru.alert === 'pemantauan' ? 'warn' : 'ok'}
                  size="sm"
                />
              ) : null}
            </div>
          </div>
          {eskalasi ? (
            <div className="row row--between">
              <span className="sub">Kasus {eskalasi.kode} · {eskalasi.statusLabel}</span>
              <Link className="link body-sm" to={`/kader/eskalasi/status/${eskalasi.id}`}>Lihat status eskalasi →</Link>
            </div>
          ) : null}
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            {data.status === 'aktif' ? (
              <Button onClick={() => navigate(kunjunganTerakhir ? `/kader/hasil/${data.id}` : `/kader/kunjungan/${data.id}`)}>
                <ClipboardList size={16} aria-hidden="true" /> {kunjunganTerakhir ? 'Catat pengukuran baru' : 'Catat pengukuran'}
              </Button>
            ) : (
              <p className="sub">Pengukuran dapat dicatat setelah anak berstatus Aktif.</p>
            )}
            {data.status === 'aktif' && data.kunjungan.length > 0 ? (
              <>
                <Button variant="secondary" onClick={() => navigate(`/kader/hasil/${data.id}`)}>Riwayat &amp; hasil</Button>
                <Button variant="secondary" onClick={() => navigate(`/kader/rekomendasi/${data.id}`)}>Rekomendasi Gizi</Button>
              </>
            ) : null}
            {data.status === 'aktif' && terbaru?.alert === 'konsultasi' && !eskalasi ? (
              <Button variant="danger" onClick={() => navigate(`/kader/eskalasi/${data.id}`)}>Ajukan eskalasi</Button>
            ) : null}
          </div>
        </div>

        <div className="grid-2">
          <section className="card stack">
            <h2 className="h3">Data anak</h2>
            <div className="stack" style={{ gap: 8 }}>
              <div className="row row--between"><span className="sub">NIK</span><span>{maskNik(data.nik)}</span></div>
              <div className="row row--between"><span className="sub">Tanggal lahir</span><span>{formatTanggalIso(data.tanggalLahir)}</span></div>
              <div className="row row--between"><span className="sub">Alergi</span><span>{data.alergi ?? 'Belum diisi'}</span></div>
              <div className="row row--between"><span className="sub">Preferensi</span><span>{data.preferensi ?? 'Belum diisi'}</span></div>
              <div className="row row--between"><span className="sub">Anggaran harian</span><span>{formatRupiah(data.anggaranHarian)}</span></div>
              <div className="row row--between"><span className="sub">Wali</span><span>{data.namaWali ?? '-'}</span></div>
            </div>
          </section>

          <section className="card stack">
            <h2 className="h3">Ubah profil</h2>
            {!bisaUbahProfil ? (
              <div className="callout callout--info">
                <span className="callout__icon" aria-hidden="true">i</span>
                <span>
                  {consent?.status === 'diajukan_hapus'
                    ? 'Wali mengajukan penghapusan data. Profil tidak dapat diubah.'
                    : 'Profil dapat dilengkapi setelah consent wali aktif.'}
                </span>
              </div>
            ) : null}
            <Field label="Alergi" htmlFor="profil-alergi" helper="Pisahkan beberapa alergi dengan koma.">
              <input
                id="profil-alergi"
                value={alergi}
                onChange={(e) => {
                  setAlergi(e.target.value);
                  if (e.target.value.trim()) setTanpaAlergi(false);
                }}
                disabled={!bisaUbahProfil || tanpaAlergi}
                placeholder="Contoh: Telur, kacang"
              />
            </Field>
            <label className="row" style={{ gap: 8 }}>
              <input
                type="checkbox"
                checked={tanpaAlergi}
                disabled={!bisaUbahProfil}
                onChange={(e) => {
                  setTanpaAlergi(e.target.checked);
                  if (e.target.checked) setAlergi('');
                }}
              />
              Tidak ada alergi
            </label>
            <Field label="Preferensi makanan" htmlFor="profil-preferensi">
              <input
                id="profil-preferensi"
                value={preferensi}
                onChange={(e) => setPreferensi(e.target.value)}
                disabled={!bisaUbahProfil}
                placeholder="Contoh: Nasi lembut, ikan, sayur"
              />
            </Field>
            <Field label="Anggaran harian" htmlFor="profil-anggaran" unit="Rp" error={galatProfil || undefined}>
              <input
                id="profil-anggaran"
                type="number"
                min={0}
                max={1000000}
                value={anggaran}
                onChange={(e) => setAnggaran(e.target.value)}
                disabled={!bisaUbahProfil}
                placeholder="25000"
              />
            </Field>
            <Button onClick={() => void simpanProfil()} loading={simpan} loadingLabel="Menyimpan…" disabled={!bisaUbahProfil}>
              Simpan profil
            </Button>
            {data.status === 'menunggu_profil' ? (
              <p className="sub">Lengkapi alergi, preferensi, dan anggaran untuk mengaktifkan anak.</p>
            ) : null}
          </section>
        </div>

        <section className="card stack">
          <div className="row row--between">
            <h2 className="h3">Akun wali &amp; undangan aktivasi</h2>
            <div className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {data.waliAkun ? (
                <StatusBadge
                  label={data.waliAkun.statusAkun === 'aktif' ? 'Akun aktif' : 'Menunggu aktivasi'}
                  status={data.waliAkun.statusAkun === 'aktif' ? 'ok' : 'warn'}
                  size="sm"
                />
              ) : null}
              <Link className="link body-sm" to="/kader/wali">
                Kelola akun wali
              </Link>
            </div>
          </div>
          {data.waliAkun ? (
            <div className="stack" style={{ gap: 6 }}>
              <div className="row row--between">
                <span className="sub">Nama wali</span>
                <span>{data.waliAkun.nama}</span>
              </div>
              <div className="row row--between">
                <span className="sub">Nama pengguna</span>
                <span>{data.waliAkun.username ?? '-'}</span>
              </div>
              <div className="row row--between">
                <span className="sub">Email</span>
                <span>{data.waliAkun.email}</span>
              </div>
              <div className="row row--between">
                <span className="sub">Nomor HP</span>
                <span>{data.waliAkun.kontak ?? '-'}</span>
              </div>
            </div>
          ) : (
            <p className="sub">Belum ada akun wali yang tertaut.</p>
          )}

          {data.undangan ? (
            <div className="callout callout--info">
              <span className="callout__icon" aria-hidden="true">i</span>
              <span>
                {data.undangan.status === 'menunggu' ? (
                  <>
                    Undangan aktivasi dikirim ke <strong>{data.undangan.email}</strong> (pengguna{' '}
                    {data.undangan.username}) dan berlaku sampai{' '}
                    {formatTanggalJam(data.undangan.kedaluwarsa)}. Wali belum menyetel kata sandi.
                  </>
                ) : data.undangan.status === 'kedaluwarsa' ? (
                  <>Undangan aktivasi wali sudah kedaluwarsa. Kirim ulang undangan agar wali dapat mengaktifkan akun.</>
                ) : data.undangan.status === 'dibatalkan' ? (
                  <>Undangan aktivasi dibatalkan. Kirim ulang undangan bila wali perlu mengaktifkan akun.</>
                ) : (
                  <>Akun wali sudah diaktivasi melalui undangan.</>
                )}
              </span>
            </div>
          ) : null}

          {data.waliAkun?.statusAkun === 'menunggu_aktivasi' ? (
            <>
              {galatUndangan ? (
                <div className="callout callout--danger" role="alert">
                  <span className="callout__icon" aria-hidden="true">!</span>
                  <span>{galatUndangan}</span>
                </div>
              ) : null}
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                <Button
                  onClick={() => void kirimUlangUndangan()}
                  loading={prosesUndangan === 'kirim'}
                  loadingLabel="Mengirim ulang…"
                >
                  <MailPlus size={16} aria-hidden="true" /> Kirim ulang undangan
                </Button>
                {data.undangan?.status === 'menunggu' ? (
                  <Button
                    variant="secondary"
                    onClick={() => void batalkanUndangan()}
                    loading={prosesUndangan === 'batal'}
                    loadingLabel="Membatalkan…"
                  >
                    Batalkan undangan
                  </Button>
                ) : null}
              </div>
              {undanganDemo ? (
                <div className="callout callout--warn">
                  <span className="callout__icon" aria-hidden="true">!</span>
                  <span>
                    Email masih mock. Tautan aktivasi terbaru:{' '}
                    <a className="link" href={undanganDemo} target="_blank" rel="noreferrer">
                      buka tautan aktivasi
                    </a>
                  </span>
                </div>
              ) : null}
            </>
          ) : null}
        </section>

        <section className="card stack">
          <div className="row row--between">
            <h2 className="h3">Consent &amp; hak data</h2>
            {consent ? <StatusBadge label={labelStatusConsent(consent.status)} status={statusConsentKeBadge(consent.status)} size="sm" /> : null}
          </div>
          {consent ? (
            <div className="stack" style={{ gap: 6 }}>
              <p className="sub">
                {consent.status === 'aktif' && consent.waktuDiberikan
                  ? `Disetujui ${formatTanggalJam(consent.waktuDiberikan)}`
                  : consent.status === 'dicabut' && consent.waktuDicabut
                    ? `Dicabut ${formatTanggalJam(consent.waktuDicabut)}`
                    : `Dibuat ${formatTanggalJam(consent.dibuatPada)}`}
                {consent.oleh ? ` oleh ${consent.oleh}` : ''}
              </p>
              {data.rincianConsent && data.rincianConsent.length > 0 ? (
                <ul className="list-clean stack" style={{ gap: 6 }}>
                  {data.rincianConsent.map((r) => (
                    <li key={r.kode} className="row row--between" style={{ gap: 8, flexWrap: 'wrap' }}>
                      <span className="body-sm">{r.judul}{r.wajib ? ' (wajib)' : ' (opsional)'}</span>
                      <StatusBadge
                        label={r.disetujui ? 'Disetujui' : consent.status === 'dicabut' ? 'Dicabut' : 'Belum disetujui'}
                        status={r.disetujui ? 'ok' : consent.status === 'dicabut' ? 'danger' : 'warn'}
                        size="sm"
                      />
                    </li>
                  ))}
                </ul>
              ) : null}
              {consent.keterangan ? <p className="sub">Keterangan: {consent.keterangan}</p> : null}
            </div>
          ) : (
            <p className="sub">Belum ada catatan consent.</p>
          )}
          {data.riwayatConsent.length > 1 ? (
            <details>
              <summary className="link body-sm">Riwayat consent ({data.riwayatConsent.length})</summary>
              <ul className="list-clean" style={{ marginTop: 8 }}>
                {data.riwayatConsent.map((c: DataConsent) => (
                  <li key={c.id} className="row row--between body-sm" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <span>{labelStatusConsent(c.status)} · {formatTanggalJam(c.dibuatPada)}</span>
                    <span className="sub">{c.oleh ?? '-'}</span>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </section>

        {consent?.status === 'diajukan_hapus' ? (
          <section className="card stack" style={{ borderColor: 'var(--danger-line)' }}>
            <div className="row">
              <Trash2 size={20} aria-hidden="true" color="var(--danger-fg)" />
              <h2 className="h3">Permintaan hapus data</h2>
            </div>
            <p className="sub">
              Wali mengajukan penghapusan data anak{consent.keterangan ? ` dengan alasan: "${consent.keterangan}"` : ''}.
              Tindakan ini menghapus data anak dan seluruh riwayat terkait secara permanen.
            </p>
            <div>
              <Button variant="danger" onClick={() => setDialogHapus(true)}>Proses hapus data</Button>
            </div>
          </section>
        ) : null}

        <section className="card stack">
          <div className="row row--between">
            <h2 className="h3">Riwayat kunjungan</h2>
            <span className="sub">{data.kunjungan.length} kunjungan</span>
          </div>
          {data.kunjungan.length === 0 ? (
            <p className="sub">Belum ada kunjungan tercatat.</p>
          ) : (
            <div className="table-wrap">
              <table className="table table--stack">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>BB</th>
                    <th>TB</th>
                    <th>Alert</th>
                  </tr>
                </thead>
                <tbody>
                  {[...data.kunjungan].reverse().map((k) => (
                    <tr key={k.id}>
                      <td data-label="Tanggal">{formatTanggalJam(k.tanggalUkur)}</td>
                      <td data-label="BB">{k.beratKg} kg</td>
                      <td data-label="TB">{k.tinggiCm} cm</td>
                      <td data-label="Alert">
                        <StatusBadge
                          label={k.alertLabel}
                          status={k.alert === 'konsultasi' ? 'danger' : k.alert === 'pemantauan' ? 'warn' : 'ok'}
                          size="sm"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={dialogHapus}
        title="Proses hapus data anak?"
        description="Seluruh data anak, kunjungan, eskalasi, dan rekomendasi terkait akan dihapus permanen sesuai permintaan wali."
        confirmLabel="Ya, hapus data"
        tone="danger"
        loading={hapus}
        onConfirm={() => void prosesHapus()}
        onCancel={() => setDialogHapus(false)}
      />
      {toast ? <Toast message={toast} onDone={() => setToast('')} /> : null}
    </AppLayout>
  );
}
