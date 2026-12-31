import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, Stethoscope, Utensils } from 'lucide-react';
import { AppLayout, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { waliApi } from '../../../core/endpoints';
import { waliNav } from '../../../core/navigation';
import {
  formatKg,
  formatRupiah,
  formatTanggalJam,
  formatTanggalPanjang,
  labelWaktuMakan,
} from '../../../core/format';
import type { WaliDashboard } from '../../../core/types';
import { useWaliAnak } from '../useWaliAnak';

// SD-09 / UC-08 — Saran gizi terpublikasi + keputusan rujukan terakhir untuk Wali.
export function WaliSaranPage() {
  const { user } = useAuth();
  const { anakList, anak, idAnak, pilihAnak, loading: loadingAnak, error: errorAnak } = useWaliAnak();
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
      setError(err instanceof Error ? err.message : 'Gagal memuat saran gizi.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [idAnak]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const rekomendasi = data?.rekomendasi ?? [];
  const utama = rekomendasi[0] ?? null;
  const lama = rekomendasi.slice(1);
  const keputusan = data?.keputusan ?? null;
  const kasusAktif = data?.kasusAktif ?? null;

  return (
    <AppLayout
      title="Saran gizi"
      roleLabel="Orang Tua/Wali"
      nav={waliNav}
      userName={user?.nama ?? 'Wali'}
      userMeta="Orang Tua/Wali"
      back={false}
    >
      <div className="stack">
        {anakList.length > 1 ? (
          <div className="chips" role="group" aria-label="Pilih anak">
            {anakList.map((a) => (
              <button key={a.id} type="button" className="chip" aria-pressed={a.id === idAnak} onClick={() => pilihAnak(a.id)}>
                {a.nama}
              </button>
            ))}
          </div>
        ) : null}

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
              <h1 className="h1">Saran gizi</h1>
              <p className="sub">{anak.nama} · {anak.umur}</p>
            </div>

            {loading ? (
              <Skeleton height={220} />
            ) : error ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>{error}</span>
              </div>
            ) : data?.aksesTerbatas ? (
              <div className="callout callout--warn">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>
                  Saran gizi terkunci karena consent belum aktif.{' '}
                  <Link className="link" to={`/wali/consent?anak=${anak.id}`}>Buka consent</Link>
                </span>
              </div>
            ) : (
              <>
                {!utama ? (
                  <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 32 }}>
                    <Utensils size={28} aria-hidden="true" color="var(--text-muted)" />
                    <h2 className="h3">Belum ada rekomendasi terpublikasi</h2>
                    <p className="sub" style={{ maxWidth: 420 }}>
                      Rekomendasi gizi dari Kader akan muncul di sini setelah divalidasi Konsulen.
                    </p>
                  </div>
                ) : (
                  <section className="card stack">
                    <div className="row row--between">
                      <div>
                        <h2 className="h2">Rekomendasi Gizi</h2>
                        <p className="sub">
                          Ditulis {utama.penulis ?? 'Kader'} · Divalidasi {utama.validator ?? 'Konsulen'}
                          {utama.waktuValidasi ? `, ${formatTanggalPanjang(utama.waktuValidasi)}` : ''}
                        </p>
                      </div>
                      <StatusBadge label="Tervalidasi Konsulen" status="ok" size="sm" />
                    </div>
                    <p className="body-sm" style={{ whiteSpace: 'pre-line' }}>{utama.isi}</p>
                    <p className="sub">{utama.sangkalan}</p>

                    <div className="stack" style={{ gap: 8 }}>
                      <div className="row row--between">
                        <h3 className="h3">Menu harian</h3>
                        <span className="pill" style={{ color: 'var(--ok-fg)' }}>
                          <CheckCircle2 size={14} aria-hidden="true" /> Bebas alergen
                        </span>
                      </div>
                      <p className="sub">
                        Estimasi {formatRupiah(utama.totalBiaya)} dari anggaran {formatRupiah(anak.anggaranHarian)} · 1 hari
                      </p>
                      <ul className="list-clean">
                        {utama.menu.map((m) => (
                          <li key={m.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                            <div className="row row--between">
                              <span className="pill">{labelWaktuMakan(m.waktuMakan)}</span>
                              <span className="body-sm" style={{ fontWeight: 600 }}>{formatRupiah(m.totalBiaya)}</span>
                            </div>
                            <p className="body-sm" style={{ fontWeight: 600, marginTop: 4 }}>{m.nama}</p>
                            <p className="sub">{m.bahan.map((b) => b.nama).join(' · ')}</p>
                          </li>
                        ))}
                      </ul>
                      <p className="sub">Total biaya menu: <strong>{formatRupiah(utama.totalBiaya)}</strong></p>
                    </div>

                    {utama.pesanKader ? (
                      <div className="callout callout--info">
                        <span className="callout__icon" aria-hidden="true">i</span>
                        <span><strong>Pesan Kader:</strong> {utama.pesanKader}</span>
                      </div>
                    ) : null}
                  </section>
                )}

                {lama.length > 0 ? (
                  <section className="card stack">
                    <h2 className="h3">Riwayat rekomendasi</h2>
                    <ul className="list-clean">
                      {lama.map((r) => (
                        <li key={r.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                          <p className="body-sm" style={{ fontWeight: 600 }}>{formatTanggalPanjang(r.waktuValidasi ?? r.dibuatPada)}</p>
                          <p className="sub">{r.validator ? `Divalidasi ${r.validator}` : 'Konsulen'} · {formatRupiah(r.totalBiaya)}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                <section className="card stack">
                  <div className="row">
                    <Stethoscope size={20} aria-hidden="true" color="var(--primary)" />
                    <h2 className="h3">Keputusan rujukan terakhir</h2>
                  </div>
                  {keputusan ? (
                    <>
                      <div className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
                        <div>
                          <p className="h3">{keputusan.jenisLabel}</p>
                          <p className="sub">
                            {keputusan.kode} · {formatTanggalJam(keputusan.waktu)}
                          </p>
                        </div>
                        <StatusBadge label={keputusan.jenis === 'rujuk_dsa' ? 'Rujuk DSA' : 'Tangani di Posyandu'} status={keputusan.jenis === 'rujuk_dsa' ? 'danger' : 'info'} size="sm" />
                      </div>
                      <p className="body-sm"><strong>Alasan:</strong> {keputusan.alasan}</p>
                      {keputusan.instruksi ? <p className="body-sm"><strong>Instruksi:</strong> {keputusan.instruksi}</p> : null}
                      <p className="sub">{keputusan.konsulen.nama ?? 'Konsulen'} {keputusan.konsulen.nomorSip ? `(${keputusan.konsulen.nomorSip})` : ''}</p>
                      {keputusan.dokumen ? (
                        <div className="callout callout--info">
                          <span className="callout__icon" aria-hidden="true"><FileText size={14} /></span>
                          <span>
                            Dokumen rujukan <strong>{keputusan.dokumen.nomor}</strong> tersedia.{' '}
                            <Link className="link" to={`/wali/dokumen-rujukan/${keputusan.idKasus}`}>
                              Lihat dokumen rujukan →
                            </Link>
                          </span>
                        </div>
                      ) : null}
                    </>
                  ) : kasusAktif ? (
                    <div className="callout callout--info">
                      <span className="callout__icon" aria-hidden="true">i</span>
                      <span>
                        Kasus <strong>{kasusAktif.kode}</strong> sedang ditangani Konsulen · status{' '}
                        <StatusBadge label={kasusAktif.statusLabel} status="info" size="sm" />. Keputusan akan tampil di sini setelah ditetapkan.
                      </span>
                    </div>
                  ) : (
                    <p className="sub">Belum ada keputusan rujukan. Tidak ada kasus eskalasi yang sedang berjalan untuk anak ini.</p>
                  )}
                </section>

                {data?.hasil ? (
                  <p className="sub" style={{ textAlign: 'center' }}>
                    Status terakhir {formatTanggalPanjang(data.kunjungan?.tanggalUkur)} · BB {formatKg(data.kunjungan?.beratKg ?? 0)} · {data.hasil.alertLabel}
                  </p>
                ) : null}
              </>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
