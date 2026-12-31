import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, Clock, Send, ShieldCheck, XCircle } from 'lucide-react';
import { AppLayout, Button, EmptyState, Field, Skeleton, StatusBadge, Toast } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { pendaftaranApi } from '../../../core/endpoints';
import { konsulenNav } from '../../../core/navigation';
import { formatTanggalJam, formatTanggalPanjang } from '../../../core/format';
import type { PanelKonsulenResponse } from '../../../core/types';

function statusTautanBadge(status: string | null | undefined): 'ok' | 'warn' | 'danger' | 'info' {
  if (status === 'aktif') return 'ok';
  if (status === 'menunggu') return 'warn';
  if (status === 'ditolak') return 'danger';
  return 'info';
}

function labelTautan(status: string | null | undefined): string {
  if (status === 'aktif') return 'Tautan aktif';
  if (status === 'menunggu') return 'Menunggu persetujuan';
  if (status === 'ditolak') return 'Ditolak';
  return 'Belum diajukan';
}

// Konsulen mendaftar mandiri → mengajukan tautan dengan kode Posyandu → Kader Posyandu menyetujui.
// Konsulen tidak melihat daftar Posyandu lain; hanya Posyandu yang sudah/pernah ia ajukan.
export function PanelPosyanduKonsulenPage() {
  const { user, muatUlangProfil } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<PanelKonsulenResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [kode, setKode] = useState('');
  const [galatKode, setGalatKode] = useState('');
  const [mengirim, setMengirim] = useState(false);

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await pendaftaranApi.panelKonsulen());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data tautan Posyandu.');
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

  async function ajukan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const bersih = kode.trim();
    if (bersih.length < 4) {
      setGalatKode('Masukkan kode Posyandu dari Kader (contoh: 3273010001).');
      return;
    }
    setGalatKode('');
    setMengirim(true);
    try {
      const res = await pendaftaranApi.ajukanTautan(bersih);
      setToast(res.pesan);
      setKode('');
      await Promise.all([muat(), muatUlangProfil()]);
    } catch (err) {
      setGalatKode(err instanceof ApiError ? err.message : 'Gagal mengajukan tautan ke Posyandu.');
    } finally {
      setMengirim(false);
    }
  }

  const konsulen = data?.konsulen;
  const daftar = data?.posyandu ?? [];
  const tautanAktif = daftar.filter((p) => p.statusPengajuan === 'aktif');

  return (
    <AppLayout
      title="Tautan Posyandu"
      roleLabel="Konsulen"
      nav={konsulenNav}
      userName={user?.nama ?? 'Konsulen'}
      userMeta={user?.nomorSip ? `Konsulen · ${user.nomorSip}` : 'Konsulen'}
      back={false}
    >
      <div className="stack">
        <div>
          <h1 className="h1">Tautan Posyandu</h1>
          <p className="sub">
            Ajukan tautan dengan kode Posyandu yang diberikan Kader. Kader Posyandu akan meninjau data
            SIP/STR Anda lalu menyetujui atau menolak permintaan.
          </p>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        {loading && !data ? <Skeleton height={160} /> : null}

        {konsulen ? (
          <section className="card stack">
            <div className="row row--between" style={{ alignItems: 'flex-start' }}>
              <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                <ShieldCheck size={24} aria-hidden="true" color="var(--primary)" />
                <div>
                  <h2 className="h2">{konsulen.nama}</h2>
                  <p className="sub">{konsulen.email}{konsulen.username ? ` · ${konsulen.username}` : ''}</p>
                </div>
              </div>
              <StatusBadge
                label={konsulen.status === 'aktif' ? 'Terverifikasi' : 'Menunggu verifikasi'}
                status={konsulen.status === 'aktif' ? 'ok' : 'warn'}
                size="sm"
              />
            </div>
            <div className="stack" style={{ gap: 6 }}>
              <div className="row row--between">
                <span className="sub">Nomor SIP</span>
                <span>{konsulen.nomorSip ?? '-'}</span>
              </div>
              <div className="row row--between">
                <span className="sub">Masa berlaku SIP</span>
                <span>
                  {konsulen.masaBerlakuSip ? formatTanggalPanjang(konsulen.masaBerlakuSip) : '-'}
                </span>
              </div>
              <div className="row row--between">
                <span className="sub">STR</span>
                <span>{konsulen.nomorStr ?? '-'}</span>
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
            {tautanAktif.length > 0 ? (
              <div className="callout callout--info">
                <span className="callout__icon" aria-hidden="true">i</span>
                <span>
                  Posyandu aktif: <strong>{tautanAktif.map((p) => p.nama).join(', ')}</strong>. Tautan
                  pertama yang disetujui dipakai sebagai Posyandu aktif Anda.
                </span>
              </div>
            ) : (
              <div className="callout callout--warn">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>
                  Belum ada Posyandu aktif. Masukkan kode Posyandu dari Kader di bawah untuk mengajukan
                  tautan.
                </span>
              </div>
            )}
          </section>
        ) : null}

        <section className="card stack">
          <div className="row">
            <Building2 size={20} aria-hidden="true" color="var(--primary)" />
            <h2 className="h3">Ajukan tautan dengan kode Posyandu</h2>
          </div>
          <p className="sub">
            Kode Posyandu adalah kode wilayah desa/kelurahan Posyandu (10 digit) yang tercantum di panel
            Kader. Minta kode tersebut kepada Kader Posyandu yang akan Anda hubungi.
          </p>
          <form className="stack" onSubmit={ajukan} noValidate>
            <Field
              label="Kode Posyandu"
              htmlFor="konsulen-kode-posyandu"
              helper="Contoh: 3273010001"
              error={galatKode || undefined}
            >
              <input
                id="konsulen-kode-posyandu"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                inputMode="numeric"
                autoComplete="off"
                placeholder="Masukkan kode Posyandu"
              />
            </Field>
            <div>
              <Button type="submit" loading={mengirim} loadingLabel="Mengirim permintaan…">
                <Send size={16} aria-hidden="true" /> Ajukan tautan
              </Button>
            </div>
          </form>
        </section>

        <section className="card stack">
          <h2 className="h3">Permintaan tautan Anda ({daftar.length})</h2>
          {daftar.length === 0 && !loading ? (
            <EmptyState
              icon={Building2}
              title="Belum ada permintaan tautan"
              description="Masukkan kode Posyandu di atas untuk mengajukan tautan ke Posyandu tersebut."
            />
          ) : (
            <div className="stack" style={{ gap: 10 }}>
              {daftar.map((p) => (
                <article key={p.id} className="card stack" style={{ gap: 8 }}>
                  <div className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
                    <div>
                      <p className="h3">{p.nama}</p>
                      <p className="sub">
                        {[p.kelurahan, p.kecamatan, p.kota].filter(Boolean).join(' · ') || 'Wilayah belum lengkap'}
                        {p.kodeWilayah ? ` · Kode ${p.kodeWilayah}` : ''}
                      </p>
                      <p className="sub">
                        {p.puskesmas ? `Puskesmas ${p.puskesmas} · ` : ''}
                        {p.jumlahKader ?? 0} Kader aktif
                      </p>
                    </div>
                    <StatusBadge
                      label={labelTautan(p.statusPengajuan)}
                      status={statusTautanBadge(p.statusPengajuan)}
                      size="sm"
                    />
                  </div>
                  {p.statusPengajuan === 'menunggu' && p.diajukanPada ? (
                    <p className="row sub" style={{ gap: 6 }}>
                      <Clock size={14} aria-hidden="true" /> Diajukan {formatTanggalJam(p.diajukanPada)}.
                      Menunggu persetujuan Kader Posyandu.
                    </p>
                  ) : null}
                  {p.statusPengajuan === 'ditolak' ? (
                    <div className="callout callout--warn">
                      <span className="callout__icon" aria-hidden="true"><XCircle size={14} /></span>
                      <span>
                        Permintaan ditolak{p.alasan ? `: ${p.alasan}` : '.'} Anda dapat mengajukan ulang
                        dengan kode Posyandu yang sama.
                      </span>
                    </div>
                  ) : null}
                  {p.statusPengajuan === 'aktif' ? (
                    <div className="callout callout--info">
                      <span className="callout__icon" aria-hidden="true"><CheckCircle2 size={14} /></span>
                      <span>Tautan aktif. Anda dapat membuka Tinjauan, Anak binaan, dan Laporan Posyandu ini.</span>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </section>

        {tautanAktif.length > 0 ? (
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <Button onClick={() => navigate('/konsulen/tinjauan')}>Buka Tinjauan</Button>
            <Button variant="secondary" onClick={() => navigate('/konsulen/anak')}>Anak binaan</Button>
          </div>
        ) : null}
      </div>
      {toast ? <Toast message={toast} onDone={() => setToast('')} /> : null}
    </AppLayout>
  );
}
