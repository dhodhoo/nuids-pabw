import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Download } from 'lucide-react';
import { AppLayout, Button, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { konsulenApi } from '../../../core/endpoints';
import { konsulenNav } from '../../../core/navigation';
import { formatBulan, formatTanggalJam, formatTanggalPanjang } from '../../../core/format';
import type { LaporanKonsulen } from '../../../core/types';

// SD-10 — Laporan Posyandu bulanan + ekspor CSV untuk Konsulen.
export function LaporanPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bulan, setBulan] = useState('');
  const [data, setData] = useState<LaporanKonsulen | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mengunduh, setMengunduh] = useState(false);
  const [galatCsv, setGalatCsv] = useState('');

  const muat = useCallback(async (b: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await konsulenApi.laporan(b || undefined);
      setData(res);
      if (!b) setBulan(res.periode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat laporan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void muat('');
  }, [muat]);

  async function eksporCsv() {
    setMengunduh(true);
    setGalatCsv('');
    try {
      await konsulenApi.csv(bulan || undefined);
    } catch (err) {
      setGalatCsv(err instanceof Error ? err.message : 'Gagal mengekspor CSV.');
    } finally {
      setMengunduh(false);
    }
  }

  const totalSebaran = data ? data.sebaran.aman + data.sebaran.pemantauan + data.sebaran.konsultasi : 0;
  const persen = (n: number) => (totalSebaran > 0 ? Math.round((n / totalSebaran) * 100) : 0);

  return (
    <AppLayout
      title="Laporan Posyandu"
      roleLabel="Konsulen"
      nav={konsulenNav}
      userName={user?.nama ?? 'Konsulen'}
      userMeta={user?.nomorSip ? `Konsulen · ${user.nomorSip}` : 'Konsulen'}
      back={false}
    >
      <div className="stack">
        <div className="row row--between" style={{ flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div>
            <h1 className="h1">Laporan Posyandu</h1>
            <p className="sub">
              Periode {data ? formatBulan(data.periode) : '-'} · {data?.posyandu?.nama ?? user?.namaPosyandu ?? 'Posyandu'}
              {data?.posyandu?.kota ? ` · ${data.posyandu.kota}` : ''}
            </p>
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field__label" htmlFor="laporan-bulan">Bulan laporan</label>
              <div className="field__control">
                <input
                  id="laporan-bulan"
                  type="month"
                  value={bulan}
                  onChange={(e) => {
                    setBulan(e.target.value);
                    if (e.target.value) void muat(e.target.value);
                  }}
                />
              </div>
            </div>
            <Button variant="secondary" onClick={() => void eksporCsv()} loading={mengunduh} loadingLabel="Menyiapkan…">
              <Download size={16} aria-hidden="true" /> Ekspor CSV
            </Button>
          </div>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}
        {galatCsv ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{galatCsv}</span>
          </div>
        ) : null}

        {loading && !data ? (
          <Skeleton height={260} />
        ) : data ? (
          <>
            <div className="stats stats--4">
              <div className="stat">
                <span className="stat__value">{data.cakupanPersen}%</span>
                <span className="stat__label">Cakupan penimbangan ({data.diukurBulanIni} dari {data.totalAktif} anak aktif)</span>
              </div>
              <div className="stat">
                <span className="stat__value">{data.perluTindakLanjut}</span>
                <span className="stat__label">Anak perlu tindak lanjut</span>
              </div>
              <div className="stat">
                <span className="stat__value">{data.eskalasiSelesai}</span>
                <span className="stat__label">Eskalasi selesai bulan ini</span>
              </div>
              <div className="stat">
                <span className="stat__value">{data.rujukanDsa}</span>
                <span className="stat__label">Rujukan ke DSA</span>
              </div>
            </div>

            <div className="grid-2">
              <section className="card stack">
                <div className="row">
                  <BarChart3 size={20} aria-hidden="true" color="var(--primary)" />
                  <h2 className="h3">Sebaran Growth Alert</h2>
                </div>
                {totalSebaran === 0 ? (
                  <p className="sub">Belum ada pengukuran pada periode ini.</p>
                ) : (
                  <div className="stack" style={{ gap: 12 }}>
                    {(
                      [
                        ['aman', 'Aman', data.sebaran.aman, 'bar__fill--ok'],
                        ['pemantauan', 'Perlu Pemantauan', data.sebaran.pemantauan, 'bar__fill--warn'],
                        ['konsultasi', 'Perlu Konsultasi', data.sebaran.konsultasi, 'bar__fill--danger'],
                      ] as [string, string, number, string][]
                    ).map(([kunci, label, jumlah, cls]) => (
                      <div key={kunci} className="stack" style={{ gap: 4 }}>
                        <div className="row row--between">
                          <span className="body-sm">{label}</span>
                          <span className="sub">{jumlah} anak · {persen(jumlah)}%</span>
                        </div>
                        <div className="bar">
                          <div className={`bar__fill ${cls}`} style={{ width: `${persen(jumlah)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="card stack">
                <h2 className="h3">Tindakan berikutnya</h2>
                <p className="body-sm">
                  {data.pemantauan} anak terdaftar pada daftar pemantauan. {data.menungguTelaahLebih24Jam} kasus menunggu telaah lebih dari 24 jam.
                </p>
                <p className="body-sm">
                  {data.menungguConsent} anak menunggu consent · {data.belumDieskalasi} anak perlu eskalasi · {data.rekomendasiTervalidasi} rekomendasi tervalidasi bulan ini.
                </p>
                <div>
                  <Button size="sm" onClick={() => navigate('/konsulen/anak?alert=pemantauan')}>
                    Buka daftar pemantauan
                  </Button>
                </div>
                <p className="sub">
                  Data dihitung dari kunjungan berstatus aktif. Dibuat {formatTanggalPanjang(data.tanggalDibuat)}.
                </p>
              </section>
            </div>

            <section className="card stack">
              <h2 className="h3">Kasus eskalasi terbaru</h2>
              {data.kasusTerbaru.length === 0 ? (
                <p className="sub">Belum ada kasus eskalasi.</p>
              ) : (
                <ul className="list-clean">
                  {data.kasusTerbaru.map((k) => (
                    <li key={k.id} className="row row--between" style={{ flexWrap: 'wrap', gap: 8, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <p className="body-sm" style={{ fontWeight: 600 }}>{k.namaAnak} · {k.kode}</p>
                        <p className="sub">
                          Diajukan {formatTanggalJam(k.diajukanPada)}
                          {k.jenisLabel ? ` · Keputusan: ${k.jenisLabel}` : ''}
                        </p>
                      </div>
                      <StatusBadge
                        label={k.statusLabel}
                        status={k.status === 'selesai' ? 'ok' : k.status === 'menunggu_telaah' || k.status === 'menunggu_data' || k.status === 'menunggu_ukur_ulang' ? 'warn' : 'info'}
                        size="sm"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : null}
      </div>
    </AppLayout>
  );
}
