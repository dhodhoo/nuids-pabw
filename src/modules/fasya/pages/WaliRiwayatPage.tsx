import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { waliApi } from '../../../core/endpoints';
import { waliNav } from '../../../core/navigation';
import { formatTanggalPanjang } from '../../../core/format';
import type { RiwayatKunjungan, WaliDashboard } from '../../../core/types';
import { useWaliAnak } from '../useWaliAnak';

const LABEL_TINDAK: Record<string, string> = {
  aman: 'Pemantauan rutin',
  pemantauan: 'Disarankan Rekomendasi Gizi',
  konsultasi: 'Eskalasi diajukan ke Konsulen',
};

// SD-09 — Riwayat perkembangan anak untuk Wali (tidak dapat diubah).
export function WaliRiwayatPage() {
  const { user } = useAuth();
  const { anak, idAnak, loading: loadingAnak, error: errorAnak } = useWaliAnak();
  const [data, setData] = useState<WaliDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
      setError(err instanceof Error ? err.message : 'Gagal memuat riwayat.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [idAnak]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const riwayat: RiwayatKunjungan[] = data?.riwayat ?? [];

  return (
    <AppLayout
      title="Riwayat perkembangan"
      roleLabel="Orang Tua/Wali"
      nav={waliNav}
      userName={user?.nama ?? 'Wali'}
      userMeta="Orang Tua/Wali"
      back="/wali"
    >
      <div className="stack">
        {loadingAnak ? (
          <Skeleton height={70} />
        ) : errorAnak ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{errorAnak}</span>
          </div>
        ) : !anak ? (
          <div className="card"><p className="h3">Belum ada data anak</p></div>
        ) : (
          <>
            <div>
              <h1 className="h1">Riwayat perkembangan</h1>
              <p className="sub">{anak.nama} · {riwayat.length} kunjungan</p>
            </div>
            <div className="callout callout--info">
              <span className="callout__icon" aria-hidden="true">i</span>
              <span>Riwayat tidak dapat diubah. Hubungi Kader bila ada data yang perlu dikoreksi.</span>
            </div>

            {loading ? (
              <Skeleton height={200} />
            ) : error ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>{error}</span>
              </div>
            ) : data?.aksesTerbatas ? (
              <div className="callout callout--warn">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>
                  Riwayat terkunci karena consent belum aktif.{' '}
                  <Link className="link" to={`/wali/consent?anak=${anak.id}`}>Buka consent</Link>
                </span>
              </div>
            ) : riwayat.length === 0 ? (
              <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 32 }}>
                <h2 className="h3">Belum ada pengukuran</h2>
                <p className="sub">Riwayat akan muncul setelah Kader mencatat kunjungan pertama.</p>
              </div>
            ) : (
              <div className="stack">
                {riwayat.map((k) => (
                  <article key={k.id} className="card stack" style={{ gap: 10 }}>
                    <div className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
                      <div>
                        <p className="body-sm" style={{ fontWeight: 700 }}>{formatTanggalPanjang(k.tanggalUkur)}</p>
                        <p className="sub">BB {k.beratKg} kg · TB {k.tinggiCm} cm</p>
                      </div>
                      <StatusBadge
                        label={k.alertLabel}
                        status={k.alert === 'konsultasi' ? 'danger' : k.alert === 'pemantauan' ? 'warn' : 'ok'}
                        size="sm"
                      />
                    </div>
                    <ul className="list-clean">
                      {k.indeks.map((ix) => (
                        <li key={ix.kunci} className="row row--between body-sm">
                          <span>{ix.label}</span>
                          <span>{ix.zTeks} · {ix.kategori}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mutedBox" style={{ background: 'var(--surface-alt)', borderRadius: 8, padding: '10px 12px' }}>
                      <p className="body-sm" style={{ fontWeight: 600 }}>{LABEL_TINDAK[k.alert] ?? k.alertLabel}</p>
                      <p className="sub">{k.langkahBerikutnya}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
