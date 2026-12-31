import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, MailPlus, ShieldCheck, XCircle } from 'lucide-react';
import { AppLayout, Button, ConfirmDialog, EmptyState, Field, Skeleton, StatusBadge, Toast } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { pendaftaranApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import { formatTanggalJam, formatTanggalPanjang } from '../../../core/format';
import type { PanelKaderResponse, TautanKonsulenItem } from '../../../core/types';

// Panel Kader: status Posyandu + verifikasi Kader lewat ajakan + permintaan tautan Konsulen.
export function PanelPosyanduPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<PanelKaderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [emailAjakan, setEmailAjakan] = useState('');
  const [galatAjakan, setGalatAjakan] = useState('');
  const [proses, setProses] = useState('');
  const [tautanDemo, setTautanDemo] = useState('');
  const [tolakTarget, setTolakTarget] = useState<TautanKonsulenItem | null>(null);
  const [alasanTolak, setAlasanTolak] = useState('');
  const [galatTolak, setGalatTolak] = useState('');

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await pendaftaranApi.panelKader());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat panel Posyandu.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  async function kirimAjakan() {
    const email = emailAjakan.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setGalatAjakan('Masukkan email Kader yang valid.');
      return;
    }
    setGalatAjakan('');
    setProses('ajakan');
    try {
      const res = await pendaftaranApi.undangKader(email);
      setEmailAjakan('');
      setTautanDemo(res.tautanDemo ?? '');
      setToast(`Ajakan terkirim ke ${res.email} (${res.nama}).`);
      await muat();
    } catch (err) {
      setGalatAjakan(err instanceof ApiError ? err.message : 'Gagal mengirim ajakan.');
    } finally {
      setProses('');
    }
  }

  async function batalkanAjakan(id: string) {
    setProses(id);
    try {
      await pendaftaranApi.batalkanAjakan(id);
      setToast('Ajakan dibatalkan.');
      await muat();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membatalkan ajakan.');
    } finally {
      setProses('');
    }
  }

  async function putuskanTautan(item: TautanKonsulenItem, aksi: 'setujui' | 'tolak', alasan?: string) {
    setProses(item.idKonsulen);
    try {
      await pendaftaranApi.putusanTautan(item.idKonsulen, aksi, alasan);
      setToast(
        aksi === 'setujui'
          ? `${item.nama} kini terhubung sebagai Konsulen Posyandu Anda.`
          : `Permintaan tautan ${item.nama} ditolak.`,
      );
      setTolakTarget(null);
      setAlasanTolak('');
      await muat();
    } catch (err) {
      const pesan = err instanceof ApiError ? err.message : 'Gagal memproses tautan Konsulen.';
      if (aksi === 'tolak') setGalatTolak(pesan);
      else setError(pesan);
    } finally {
      setProses('');
    }
  }

  const menungguVerifikasi = data?.menungguVerifikasi ?? false;
  const konsulenMenunggu = (data?.konsulen ?? []).filter((k) => k.status === 'menunggu');
  const konsulenAktif = (data?.konsulen ?? []).filter((k) => k.status === 'aktif');

  return (
    <AppLayout
      title="Posyandu & verifikasi"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back={false}
    >
      <div className="stack">
        <div>
          <h1 className="h1">Posyandu &amp; verifikasi</h1>
          <p className="sub">Kelola verifikasi Kader, tautan Konsulen, dan profil Posyandu Anda.</p>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        {loading && !data ? (
          <>
            <Skeleton height={140} />
            <Skeleton height={180} />
          </>
        ) : null}

        {menungguVerifikasi ? (
          <div className="callout callout--warn">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>
              Akun Anda masih <strong>menunggu verifikasi Kader Posyandu</strong>. Minta Kader Posyandu
              aktif mengirim ajakan ke email Anda, lalu buka tautan ajakan untuk mengaktifkan akun.
            </span>
          </div>
        ) : null}

        {data?.posyandu ? (
          <section className="card stack" style={{ gap: 10 }}>
            <div className="row row--between" style={{ alignItems: 'flex-start' }}>
              <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                <Building2 size={24} aria-hidden="true" color="var(--primary)" />
                <div>
                  <h2 className="h2">{data.posyandu.nama}</h2>
                  <p className="sub">
                    {[data.posyandu.kelurahan, data.posyandu.kecamatan, data.posyandu.kota]
                      .filter(Boolean)
                      .join(' · ') || 'Wilayah belum lengkap'}
                  </p>
                </div>
              </div>
              <StatusBadge
                label={data.posyandu.terverifikasi ? 'Terverifikasi' : 'Belum terverifikasi'}
                status={data.posyandu.terverifikasi ? 'ok' : 'warn'}
                size="sm"
              />
            </div>
            <div className="stack" style={{ gap: 6 }}>
              <div className="row row--between">
                <span className="sub">Kode Posyandu (bagikan ke Konsulen)</span>
                <span>{data.posyandu.kodeWilayah ?? '-'}</span>
              </div>
              <div className="row row--between">
                <span className="sub">Puskesmas pembina</span>
                <span>{data.posyandu.puskesmas ?? '-'}</span>
              </div>
              <div className="row row--between">
                <span className="sub">Alamat</span>
                <span>{data.posyandu.alamat ?? '-'}</span>
              </div>
              <div className="row row--between">
                <span className="sub">Diklaim</span>
                <span>
                  {data.posyandu.diklaimPada ? formatTanggalJam(data.posyandu.diklaimPada) : '-'}
                </span>
              </div>
              <div className="row row--between">
                <span className="sub">Kader aktif</span>
                <span>{data.posyandu.jumlahKader} Kader</span>
              </div>
            </div>
            <p className="sub">
              Verifikasi Posyandu memakai skema <strong>klaim pertama + ajakan Kader</strong>: Kader pertama
              yang mengklaim Posyandu menjadi Kader pemilik klaim, Kader lain bergabung lewat ajakan.
            </p>
          </section>
        ) : null}

        {data?.posyandu && !menungguVerifikasi ? (
          <>
            <section className="card stack">
              <h2 className="h3">Kader terverifikasi ({data.kader.length})</h2>
              <div className="stack" style={{ gap: 8 }}>
                {data.kader.map((k) => (
                  <div key={k.id} className="row row--between" style={{ alignItems: 'flex-start' }}>
                    <div>
                      <p className="body-sm" style={{ fontWeight: 600 }}>{k.nama}</p>
                      <p className="sub">{k.email} · NIP {k.nip ?? '-'}</p>
                    </div>
                    <StatusBadge label="Terverifikasi" status="ok" size="sm" />
                  </div>
                ))}
              </div>
            </section>

            <section className="card stack">
              <div className="row">
                <MailPlus size={20} aria-hidden="true" color="var(--primary)" />
                <h2 className="h3">Ajakan Kader baru</h2>
              </div>
              <p className="sub">
                Calon Kader mendaftar lewat halaman <strong>Daftar Kader → Gabung Posyandu</strong>, lalu
                Anda mengirim ajakan ke email mereka. Menerima ajakan mengaktifkan akun Kader di Posyandu ini.
              </p>
              <Field label="Email Kader yang sudah mendaftar" htmlFor="ajakan-email" error={galatAjakan || undefined}>
                <input
                  id="ajakan-email"
                  type="email"
                  value={emailAjakan}
                  onChange={(e) => setEmailAjakan(e.target.value)}
                  placeholder="nama.kader@email.test"
                />
              </Field>
              <div>
                <Button onClick={() => void kirimAjakan()} loading={proses === 'ajakan'} loadingLabel="Mengirim…">
                  <MailPlus size={16} aria-hidden="true" /> Kirim ajakan
                </Button>
              </div>
              {tautanDemo ? (
                <div className="callout callout--warn">
                  <span className="callout__icon" aria-hidden="true">!</span>
                  <span>
                    Email masih mock. Tautan ajakan untuk dibagikan:{' '}
                    <a className="link" href={tautanDemo} target="_blank" rel="noreferrer">
                      buka tautan ajakan
                    </a>
                  </span>
                </div>
              ) : null}

              {data.kaderMenunggu.length > 0 ? (
                <div className="stack" style={{ gap: 8 }}>
                  <p className="sub">Menunggu verifikasi ({data.kaderMenunggu.length})</p>
                  {data.kaderMenunggu.map((k) => (
                    <div key={k.id} className="card" style={{ padding: 12 }}>
                      <div className="row row--between" style={{ alignItems: 'flex-start' }}>
                        <div>
                          <p className="body-sm" style={{ fontWeight: 600 }}>{k.nama}</p>
                          <p className="sub">{k.email}</p>
                          <p className="sub">NIP {k.nip ?? '-'} · NIK {k.nik ?? '-'} · HP {k.kontak ?? '-'}</p>
                          <p className="sub">Bukti: {k.bukti ?? '-'}</p>
                        </div>
                        <StatusBadge label="Menunggu Ajakan" status="warn" size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="sub">Belum ada Kader baru yang menunggu verifikasi.</p>
              )}

              {data.ajakan.length > 0 ? (
                <div className="stack" style={{ gap: 8 }}>
                  <p className="sub">Ajakan aktif ({data.ajakan.length})</p>
                  {data.ajakan.map((a) => (
                    <div key={a.id} className="row row--between" style={{ alignItems: 'flex-start' }}>
                      <div>
                        <p className="body-sm" style={{ fontWeight: 600 }}>{a.nama}</p>
                        <p className="sub">
                          {a.email} · berlaku s.d. {formatTanggalJam(a.kedaluwarsa)}
                        </p>
                      </div>
                      <Button size="sm" variant="secondary" loading={proses === a.id} onClick={() => void batalkanAjakan(a.id)}>
                        Batalkan
                      </Button>
                    </div>
                  ))}
                  {tautanDemo ? null : (
                    <p className="sub">
                      Tautan ajakan dikirim ke email masing-masing Kader (mode demo: tautan ditampilkan saat
                      ajakan dikirim).
                    </p>
                  )}
                </div>
              ) : null}
            </section>
          </>
        ) : null}

        {data?.posyandu ? (
          <section className="card stack">
            <div className="row">
              <ShieldCheck size={20} aria-hidden="true" color="var(--primary)" />
              <h2 className="h3">Permintaan tautan Konsulen ({konsulenMenunggu.length})</h2>
            </div>
            {konsulenMenunggu.length === 0 ? (
              <EmptyState
                icon={ShieldCheck}
                title="Tidak ada permintaan tautan"
                description="Konsulen yang mengajukan tautan akan muncul di sini untuk Anda setujui atau tolak."
              />
            ) : (
              <div className="stack" style={{ gap: 10 }}>
                {konsulenMenunggu.map((k) => (
                  <article key={k.idKonsulen} className="card stack" style={{ gap: 8 }}>
                    <div className="row row--between" style={{ alignItems: 'flex-start' }}>
                      <div>
                        <p className="h3">{k.nama}</p>
                        <p className="sub">{k.email ?? '-'}</p>
                      </div>
                      <StatusBadge label="Menunggu Persetujuan" status="warn" size="sm" />
                    </div>
                    <div className="stack" style={{ gap: 4 }}>
                      <div className="row row--between">
                        <span className="sub">Nomor SIP</span>
                        <span>{k.nomorSip ?? '-'}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">Masa berlaku SIP</span>
                        <span>{k.masaBerlakuSip ? formatTanggalPanjang(k.masaBerlakuSip) : '-'}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">STR</span>
                        <span>{k.nomorStr ?? '-'}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">Spesialisasi</span>
                        <span>{k.spesialisasi ?? '-'}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">Institusi</span>
                        <span>{k.institusi ?? '-'}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">Diajukan</span>
                        <span>{formatTanggalJam(k.diajukanPada)}</span>
                      </div>
                    </div>
                    <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                      <Button
                        onClick={() => void putuskanTautan(k, 'setujui')}
                        loading={proses === k.idKonsulen}
                        loadingLabel="Menyetujui…"
                      >
                        <CheckCircle2 size={16} aria-hidden="true" /> Setujui tautan
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setTolakTarget(k);
                          setAlasanTolak('');
                          setGalatTolak('');
                        }}
                      >
                        <XCircle size={16} aria-hidden="true" /> Tolak
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {konsulenAktif.length > 0 ? (
              <div className="stack" style={{ gap: 8 }}>
                <p className="sub">Konsulen terhubung ({konsulenAktif.length})</p>
                {konsulenAktif.map((k) => (
                  <div key={k.idKonsulen} className="row row--between" style={{ alignItems: 'flex-start' }}>
                    <div>
                      <p className="body-sm" style={{ fontWeight: 600 }}>{k.nama}</p>
                      <p className="sub">
                        {k.spesialisasi ?? 'Konsulen'} · SIP {k.nomorSip ?? '-'} · {k.institusi ?? '-'}
                      </p>
                    </div>
                    <StatusBadge label="Terverifikasi" status="ok" size="sm" />
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
          <Button variant="secondary" onClick={() => navigate('/kader/antrean')}>
            Kembali ke antrean
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(tolakTarget)}
        title={`Tolak permintaan tautan ${tolakTarget?.nama ?? ''}?`}
        description="Konsulen akan menerima notifikasi penolakan beserta alasan Anda."
        confirmLabel="Ya, tolak"
        tone="danger"
        loading={Boolean(tolakTarget && proses === tolakTarget.idKonsulen)}
        onConfirm={() => tolakTarget && void putuskanTautan(tolakTarget, 'tolak', alasanTolak)}
        onCancel={() => setTolakTarget(null)}
      >
        <Field label="Alasan penolakan (opsional)" htmlFor="alasan-tolak-tautan" error={galatTolak || undefined}>
          <textarea
            id="alasan-tolak-tautan"
            rows={3}
            maxLength={300}
            value={alasanTolak}
            onChange={(e) => setAlasanTolak(e.target.value)}
            placeholder="Contoh: SIP tidak sesuai wilayah kerja."
          />
        </Field>
      </ConfirmDialog>
      {toast ? <Toast message={toast} onDone={() => setToast('')} /> : null}
    </AppLayout>
  );
}
