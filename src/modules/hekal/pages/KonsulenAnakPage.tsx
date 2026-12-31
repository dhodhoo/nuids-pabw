import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { AppLayout, Button, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { konsulenApi } from '../../../core/endpoints';
import { konsulenNav } from '../../../core/navigation';
import {
  alertKeStatus,
  labelStatusConsent,
  statusConsentKeBadge,
} from '../../../core/format';
import type { KonsulenAnakResponse } from '../../../core/types';

// SD-10 — Konsulen melihat anak di Posyandu binaan (cari, filter alert, pagination).
export function KonsulenAnakPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const [data, setData] = useState<KonsulenAnakResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState(search.get('q') ?? '');
  const alert = search.get('alert') ?? '';
  const pageParam = Number(search.get('page') ?? '1') || 1;

  const muat = useCallback(async (kata: string, alertVal: string, hal: number) => {
    setLoading(true);
    setError('');
    try {
      const res = await konsulenApi.anak({
        q: kata.trim() || undefined,
        alert: alertVal || undefined,
        page: hal,
        limit: 5,
      });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar anak.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void muat(q, alert, pageParam), q ? 300 : 0);
    return () => clearTimeout(t);
  }, [q, alert, pageParam, muat]);

  function ubahParam(next: { q?: string; alert?: string; page?: number }) {
    const params = new URLSearchParams();
    const nq = next.q ?? q;
    const na = next.alert ?? alert;
    const np = next.page ?? 1;
    if (nq.trim()) params.set('q', nq.trim());
    if (na) params.set('alert', na);
    if (np > 1) params.set('page', String(np));
    setSearch(params, { replace: true });
  }

  const items = data?.items ?? [];

  return (
    <AppLayout
      title="Anak binaan"
      roleLabel="Konsulen"
      nav={konsulenNav}
      userName={user?.nama ?? 'Konsulen'}
      userMeta={user?.nomorSip ? `Konsulen · ${user.nomorSip}` : 'Konsulen'}
      back={false}
    >
      <div className="stack">
        <div>
          <h1 className="h1">Anak di Posyandu binaan</h1>
          <p className="sub">
            {data?.posyandu?.nama ?? user?.namaPosyandu ?? 'Posyandu'} · {data?.total ?? 0} anak terdaftar ·{' '}
            {items.length} ditampilkan
          </p>
        </div>

        <div className="card stack" style={{ gap: 12 }}>
          <div className="toolbar" style={{ gap: 12 }}>
            <div className="field" style={{ marginBottom: 0, flex: 1, minWidth: 220 }}>
              <label className="field__label" htmlFor="konsulen-cari">Cari anak</label>
              <div className="field__control">
                <Search size={18} aria-hidden="true" style={{ marginLeft: 12, color: 'var(--text-muted)' }} />
                <input
                  id="konsulen-cari"
                  type="search"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    ubahParam({ q: e.target.value, page: 1 });
                  }}
                  placeholder="Nama, NIK, atau nama ibu"
                />
              </div>
            </div>
            <div className="field" style={{ marginBottom: 0, minWidth: 200 }}>
              <label className="field__label" htmlFor="konsulen-alert">Growth Alert</label>
              <div className="field__control">
                <select
                  id="konsulen-alert"
                  value={alert}
                  onChange={(e) => ubahParam({ alert: e.target.value, page: 1 })}
                  style={{ width: '100%', border: 0, background: 'transparent', padding: '12px 14px', font: 'inherit' }}
                >
                  <option value="">Semua alert</option>
                  <option value="aman">Aman</option>
                  <option value="pemantauan">Perlu Pemantauan</option>
                  <option value="konsultasi">Perlu Konsultasi</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        {loading && !data ? (
          <Skeleton height={220} />
        ) : items.length === 0 ? (
          <div className="card">
            <p className="h3">Tidak ada anak yang cocok</p>
            <p className="sub">Ubah kata kunci atau filter Growth Alert.</p>
          </div>
        ) : (
          <>
            <div className="card table-wrap" style={{ padding: 0 }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nama anak</th>
                      <th>Umur</th>
                      <th>Wali</th>
                      <th>Growth Alert</th>
                      <th>Status consent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((a) => (
                      <tr
                        key={a.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/konsulen/anak/${a.id}`)}
                      >
                        <td>
                          <p className="body-sm" style={{ fontWeight: 600 }}>{a.nama}</p>
                          <p className="sub">Ibu {a.namaIbu ?? '-'}</p>
                        </td>
                        <td>{a.umur}</td>
                        <td>{a.namaWali ?? '-'}</td>
                        <td>
                          {a.kunjunganTerakhir ? (
                            <StatusBadge
                              label={a.kunjunganTerakhir.alertLabel ?? 'Belum ada hasil'}
                              status={alertKeStatus(a.kunjunganTerakhir.alert)}
                              size="sm"
                            />
                          ) : (
                            <StatusBadge label="Belum diukur" status="info" size="sm" />
                          )}
                        </td>
                        <td>
                          <StatusBadge
                            label={labelStatusConsent(a.consentStatus)}
                            status={statusConsentKeBadge(a.consentStatus)}
                            size="sm"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            </div>

            <div className="row row--between" style={{ flexWrap: 'wrap', gap: 8 }}>
              <p className="sub">
                Halaman {data?.page ?? 1} dari {data?.totalPages ?? 1} · Menampilkan {items.length} dari {data?.total ?? 0} anak
              </p>
              <div className="row" style={{ gap: 8 }}>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={(data?.page ?? 1) <= 1}
                  onClick={() => ubahParam({ page: Math.max(1, (data?.page ?? 1) - 1) })}
                >
                  ‹ Sebelumnya
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={(data?.page ?? 1) >= (data?.totalPages ?? 1)}
                  onClick={() => ubahParam({ page: (data?.page ?? 1) + 1 })}
                >
                  Berikutnya ›
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
