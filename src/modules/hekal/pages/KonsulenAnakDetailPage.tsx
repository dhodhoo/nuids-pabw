import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout, GrowthChart, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { konsulenApi } from '../../../core/endpoints';
import { konsulenNav } from '../../../core/navigation';
import {
  alertKeStatus,
  formatTanggalJam,
  formatTanggalPanjang,
  labelStatusConsent,
  maskNik,
  statusConsentKeBadge,
} from '../../../core/format';
import type { DataConsent, GrafikBbu, RiwayatKunjungan } from '../../../core/types';
import type { AnakDetail } from '../../../core/types';

interface DetailKonsulen {
  anak: AnakDetail;
  riwayat: RiwayatKunjungan[];
  grafik: GrafikBbu;
  consent: DataConsent | null;
  riwayatConsent: DataConsent[];
  eskalasi: { id: string; kode: string; status: string; statusLabel: string } | null;
}

// Detail anak (read-only) untuk Konsulen.
export function KonsulenAnakDetailPage() {
  const { childId = '' } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState<DetailKonsulen | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const muat = useCallback(async () => {
    if (!childId) return;
    setLoading(true);
    setError('');
    try {
      setData(await konsulenApi.detailAnak(childId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat detail anak.');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    void muat();
  }, [muat]);

  if (loading) {
    return (
      <AppLayout title="Detail anak" roleLabel="Konsulen" nav={konsulenNav} userName={user?.nama} back="/konsulen/anak">
        <Skeleton height={240} />
      </AppLayout>
    );
  }

  if (error || !data) {
    return (
      <AppLayout title="Detail anak" roleLabel="Konsulen" nav={konsulenNav} userName={user?.nama} back="/konsulen/anak">
        <div className="callout callout--danger" role="alert">
          <span className="callout__icon" aria-hidden="true">!</span>
          <span>{error || 'Data anak tidak ditemukan.'}</span>
        </div>
        <p style={{ marginTop: 12 }}><Link className="link backlink" to="/konsulen/anak">← Kembali ke daftar anak</Link></p>
      </AppLayout>
    );
  }

  const { anak } = data;
  const riwayatTerbaru = [...data.riwayat].reverse();
  const terbaru = riwayatTerbaru[0] ?? null;

  return (
    <AppLayout
      title="Detail anak"
      roleLabel="Konsulen"
      nav={konsulenNav}
      userName={user?.nama ?? 'Konsulen'}
      userMeta={user?.nomorSip ? `Konsulen · ${user.nomorSip}` : 'Konsulen'}
      back="/konsulen/anak"
    >
      <div className="stack">
        <div className="card stack" style={{ gap: 8 }}>
          <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
            <span className="avatar" aria-hidden="true">{anak.inisial}</span>
            <div className="grow">
              <h2 className="h2">{anak.nama}</h2>
              <p className="sub">{anak.umur} · {anak.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · {anak.posyandu}</p>
            </div>
            {terbaru ? (
              <StatusBadge
                label={terbaru.alertLabel}
                status={alertKeStatus(terbaru.alert)}
                size="sm"
              />
            ) : null}
          </div>
          <div className="stats stats--3">
            <div className="stat">
              <span className="stat__label">NIK</span>
              <span className="body-sm" style={{ fontWeight: 600 }}>{maskNik(anak.nik)}</span>
            </div>
            <div className="stat">
              <span className="stat__label">Wali</span>
              <span className="body-sm" style={{ fontWeight: 600 }}>{anak.namaWali ?? '-'}</span>
            </div>
            <div className="stat">
              <span className="stat__label">Status consent</span>
              <StatusBadge
                label={labelStatusConsent(data.consent?.status)}
                status={statusConsentKeBadge(data.consent?.status)}
                size="sm"
              />
            </div>
          </div>
          {data.eskalasi ? (
            <div className="callout callout--info">
              <span className="callout__icon" aria-hidden="true">i</span>
              <span>
                Kasus aktif <strong>{data.eskalasi.kode}</strong> · <StatusBadge label={data.eskalasi.statusLabel} status="info" size="sm" />
              </span>
            </div>
          ) : null}
        </div>

        <div className="grid-2">
          <section className="card stack">
            <h2 className="h3">Grafik berat badan menurut umur</h2>
            <GrowthChart grafik={data.grafik} />
          </section>

          <section className="card stack">
            <h2 className="h3">Profil gizi</h2>
            <div className="stack" style={{ gap: 8 }}>
              <div className="row row--between"><span className="sub">Alergi</span><span className="body-sm">{anak.alergi ?? '-'}</span></div>
              <div className="row row--between"><span className="sub">Preferensi</span><span className="body-sm">{anak.preferensi ?? '-'}</span></div>
              <div className="row row--between"><span className="sub">Anggaran harian</span><span className="body-sm">{anak.anggaranHarian !== null ? `Rp ${anak.anggaranHarian.toLocaleString('id-ID')}` : '-'}</span></div>
              <div className="row row--between"><span className="sub">Total kunjungan</span><span className="body-sm">{data.riwayat.length}</span></div>
            </div>
          </section>
        </div>

        <section className="card stack">
          <div className="row row--between">
            <h2 className="h3">Riwayat kunjungan &amp; z-score</h2>
            <Link className="link body-sm backlink" to="/konsulen/anak">← Kembali ke daftar anak</Link>
          </div>
          {riwayatTerbaru.length === 0 ? (
            <p className="sub">Belum ada kunjungan tercatat.</p>
          ) : (
            <div className="table-wrap">
              <table className="table table--stack">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>TB</th>
                    <th>BB</th>
                    <th>TB/U</th>
                    <th>BB/U</th>
                    <th>BB/TB</th>
                    <th>Alert</th>
                  </tr>
                </thead>
                <tbody>
                  {riwayatTerbaru.map((k) => {
                    const ix = (kunci: string) => k.indeks.find((i) => i.kunci === kunci);
                    return (
                      <tr key={k.id}>
                        <td data-label="Tanggal">{formatTanggalPanjang(k.tanggalUkur)}</td>
                        <td data-label="TB">{k.tinggiCm} cm</td>
                        <td data-label="BB">{k.beratKg} kg</td>
                        <td data-label="TB/U">{ix('tbu')?.zTeks ?? '-'}</td>
                        <td data-label="BB/U">{ix('bbu')?.zTeks ?? '-'}</td>
                        <td data-label="BB/TB">{ix('bbtb')?.zTeks ?? '-'}</td>
                        <td data-label="Alert">
                          <StatusBadge label={k.alertLabel} status={alertKeStatus(k.alert)} size="sm" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card stack">
          <h2 className="h3">Riwayat consent</h2>
          {data.riwayatConsent.length === 0 ? (
            <p className="sub">Belum ada catatan consent.</p>
          ) : (
            <ul className="list-clean">
              {data.riwayatConsent.map((c) => (
                <li key={c.id} className="row row--between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <span className="body-sm">{labelStatusConsent(c.status)} · {formatTanggalJam(c.dibuatPada)}</span>
                  <span className="sub">{c.oleh ?? '-'}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
