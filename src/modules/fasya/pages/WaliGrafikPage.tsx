import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout, GrowthChart, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { waliApi } from '../../../core/endpoints';
import { waliNav } from '../../../core/navigation';
import { formatTanggalPanjang } from '../../../core/format';
import type { WaliDashboard } from '../../../core/types';
import { useWaliAnak } from '../useWaliAnak';

type Indikator = 'bbu' | 'tbu' | 'bbtb';

function statusKeBadge(status: string): 'ok' | 'warn' | 'danger' | 'over' {
  if (status === 'ok' || status === 'warn' || status === 'danger' || status === 'over') return status;
  return 'warn';
}

function angka(nilai: number): string {
  return nilai.toLocaleString('id-ID', { maximumFractionDigits: 1 });
}

const TAB: { kunci: Indikator; label: string }[] = [
  { kunci: 'bbu', label: 'BB/U' },
  { kunci: 'tbu', label: 'TB/U' },
  { kunci: 'bbtb', label: 'BB/TB' },
];

// SD-09 — Grafik pertumbuhan anak (BB/U, TB/U, BB/TB) dengan mode tabel.
export function WaliGrafikPage() {
  const { user } = useAuth();
  const { anak, idAnak, loading: loadingAnak, error: errorAnak } = useWaliAnak();
  const [data, setData] = useState<WaliDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [indikator, setIndikator] = useState<Indikator>('bbu');
  const [mode, setMode] = useState<'grafik' | 'tabel'>('grafik');

  const muat = useCallback(async () => {
    if (!idAnak) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      setData(await waliApi.dashboard(idAnak));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat grafik.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [idAnak]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const grafik = data?.grafik ? data.grafik[indikator] : null;
  const titikIndikator = grafik?.titik ?? [];
  const hasil = data?.hasil ?? null;
  const indeksAktif = hasil?.indeks.find((i) => i.kunci === indikator) ?? null;

  return (
    <AppLayout
      title="Grafik pertumbuhan"
      roleLabel="Orang Tua/Wali"
      nav={waliNav}
      userName={user?.nama ?? 'Wali'}
      userMeta="Orang Tua/Wali"
      back={false}
    >
      <div className="stack column-narrow">
        {loadingAnak ? (
          <Skeleton height={70} />
        ) : errorAnak ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{errorAnak}</span>
          </div>
        ) : !anak ? (
          <div className="card">
            <p className="h3">Belum ada data anak</p>
          </div>
        ) : (
          <>
            <div className="card stack" style={{ gap: 6 }}>
              <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                <span className="avatar" aria-hidden="true">{anak.inisial}</span>
                <div className="grow">
                  <h2 className="h2">{anak.nama}</h2>
                  <p className="sub">
                    {anak.umur} · {anak.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                  </p>
                </div>
              </div>
            </div>

            {loading ? (
              <Skeleton height={260} />
            ) : error ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>{error}</span>
              </div>
            ) : data?.aksesTerbatas || !grafik ? (
              <div className="callout callout--warn">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>
                  Data grafik terkunci karena consent belum aktif.{' '}
                  <Link className="link" to={`/wali/consent?anak=${anak.id}`}>Buka consent</Link>
                </span>
              </div>
            ) : (
              <>
                <div className="row row--between" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <div className="tablist" role="tablist" aria-label="Indikator pertumbuhan">
                    {TAB.map((t) => (
                      <button
                        key={t.kunci}
                        type="button"
                        role="tab"
                        className="tablist__btn"
                        aria-selected={indikator === t.kunci}
                        onClick={() => setIndikator(t.kunci)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="segment" role="group" aria-label="Mode tampilan">
                    <button type="button" className="segment__item" aria-pressed={mode === 'grafik'} onClick={() => setMode('grafik')}>
                      Lihat grafik
                    </button>
                    <button type="button" className="segment__item" aria-pressed={mode === 'tabel'} onClick={() => setMode('tabel')}>
                      Lihat tabel
                    </button>
                  </div>
                </div>

                <section className="card stack">
                  <div className="row row--between">
                    <h2 className="h3">{grafik.label}</h2>
                    {indeksAktif ? (
                      <StatusBadge
                        label={indeksAktif.statusLabel}
                        status={indeksAktif.status === 'normal' || indeksAktif.status === 'ok' ? 'ok' : indeksAktif.status === 'warn' ? 'warn' : indeksAktif.status === 'over' ? 'over' : 'danger'}
                        size="sm"
                      />
                    ) : null}
                  </div>
                  {mode === 'grafik' ? (
                    <GrowthChart grafik={grafik} />
                  ) : (
                    <div className="table-wrap">
                      <table className="table table--stack">
                        <thead>
                          <tr>
                            <th>{indikator === 'bbtb' ? 'TB (cm)' : 'Umur (bulan)'}</th>
                            <th>{indikator === 'tbu' ? 'TB (cm)' : 'BB (kg)'}</th>
                            <th>Median</th>
                            <th>Z-score</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {titikIndikator.length === 0 ? (
                            <tr><td colSpan={5} className="sub">Belum ada titik data.</td></tr>
                          ) : (
                            titikIndikator.map((t, i) => (
                              <tr key={i}>
                                <td data-label={indikator === 'bbtb' ? 'TB' : 'Umur'}>{angka(t.xValue)} {indikator === 'bbtb' ? 'cm' : 'bln'}</td>
                                <td data-label={indikator === 'tbu' ? 'TB' : 'BB'}>{angka(t.nilai)} {indikator === 'tbu' ? 'cm' : 'kg'}</td>
                                <td data-label="Median">{angka(t.median)} {indikator === 'tbu' ? 'cm' : 'kg'}</td>
                                <td data-label="Z-score">{t.zTeks}</td>
                                <td data-label="Status">
                                  <StatusBadge
                                    label={t.statusLabel}
                                    status={statusKeBadge(t.status)}
                                    size="sm"
                                  />
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                {hasil ? (
                  <section className="card stack">
                    <h2 className="h3">Ringkasan status</h2>
                    <ul className="list-clean">
                      {hasil.indeks.map((ix) => (
                        <li key={ix.kunci} className="row row--between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                          <span className="body-sm" style={{ fontWeight: 600 }}>{ix.label}</span>
                          <span className="row" style={{ gap: 8 }}>
                            <span className="sub">{ix.zTeks} · {ix.kategori}</span>
                            <StatusBadge
                              label={ix.statusLabel}
                              status={ix.status === 'normal' || ix.status === 'ok' ? 'ok' : ix.status === 'warn' ? 'warn' : ix.status === 'over' ? 'over' : 'danger'}
                              size="sm"
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                    {hasil.alert === 'konsultasi' ? (
                      <div className="callout callout--danger">
                        <span className="callout__icon" aria-hidden="true">!</span>
                        <span>Anak perlu segera diperiksa. Bawa ke puskesmas hari ini.</span>
                      </div>
                    ) : hasil.alert === 'pemantauan' ? (
                      <div className="callout callout--warn">
                        <span className="callout__icon" aria-hidden="true">!</span>
                        <span>Perlu pemantauan: ulangi pengukuran di Posyandu berikutnya dan perhatikan asupan gizi.</span>
                      </div>
                    ) : null}
                    <p className="sub">
                      Diukur {formatTanggalPanjang(data?.kunjungan?.tanggalUkur)} · Growth Alert: {hasil.alertLabel}
                    </p>
                  </section>
                ) : null}

                <p className="sub" style={{ textAlign: 'center' }}>
                  Grafik dan status bersifat informatif dan bukan diagnosis.
                </p>
              </>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
