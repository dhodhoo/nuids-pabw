import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppLayout, Button, GrowthChart, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { kaderNav } from '../../../core/navigation';
import type { HasilPertumbuhan } from '../../../core/types';
import { ridhoApi } from '../api';
import {
  alertKeStatus,
  formatCm,
  formatKg,
  formatTanggalJam,
  formatTanggalPanjang,
  labelCaraUkur,
  labelKondisi,
  statusKasusKeBadge,
} from '../../../core/format';
import styles from '../ridho.module.css';

// SD-03 A5 — Hasil pertumbuhan: alert Growth Alert, 3 indeks z-score,
// grafik BB/U, dan tombol ajukan eskalasi bila alert konsultasi belum dieskalasi.
export function ResultPage() {
  const { childId = '' } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const state = location.state as { baruDisimpan?: boolean; perluEskalasi?: boolean } | null;
  const idKunjungan = search.get('kunjungan') ?? undefined;

  const [data, setData] = useState<HasilPertumbuhan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [tampilTabel, setTampilTabel] = useState(false);

  useEffect(() => {
    if (state?.baruDisimpan) {
      setToast('Kunjungan tersimpan. Hasil z-score sudah dihitung.');
      const timer = setTimeout(() => setToast(''), 4000);
      return () => clearTimeout(timer);
    }
    return undefined;
    // hanya saat mount / setelah simpan
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let aktif = true;
    setLoading(true);
    setError('');
    ridhoApi
      .hasilAnak(childId, idKunjungan)
      .then((res) => {
        if (aktif) setData(res);
      })
      .catch((err) => {
        if (aktif) setError(err instanceof Error ? err.message : 'Gagal memuat hasil.');
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [childId, idKunjungan]);

  const anak = data?.anak;
  const kunjungan = data?.kunjungan;
  const hasil = data?.hasil;
  const riwayatUrut = data ? [...data.riwayat].reverse() : [];

  if (loading) {
    return (
      <AppLayout
        title="Hasil pertumbuhan"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back="/kader/antrean"
      >
        <div className="stack">
          <div className="skeleton" style={{ height: 96 }} />
          <div className="result-grid">
            <div className="skeleton" style={{ height: 280 }} />
            <div className="skeleton" style={{ height: 280 }} />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !data || !anak) {
    return (
      <AppLayout
        title="Hasil pertumbuhan"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back="/kader/antrean"
      >
        <div className="alertbanner" role="alert">
          <strong>Gagal memuat hasil</strong>
          <span>{error || 'Data tidak ditemukan.'}</span>
          <div>
            <Button size="sm" variant="secondary" onClick={() => navigate('/kader/antrean')}>
              Kembali ke antrean
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  const alertKelas =
    hasil?.alert === 'konsultasi'
      ? 'alertbanner'
      : hasil?.alert === 'pemantauan'
        ? 'alertbanner alertbanner--warn'
        : 'alertbanner alertbanner--info';

  return (
    <AppLayout
      title="Hasil pertumbuhan"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={anak.posyandu}
      back="/kader/antrean"
    >
      <div className="stack">
        <div className="card">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <span className="avatar" aria-hidden="true">
              {anak.inisial}
            </span>
            <div className="grow">
              <p className="h3">{anak.nama}</p>
              <p className="sub">
                {anak.umur} · {anak.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · Ibu{' '}
                {anak.namaIbu ?? '-'}
              </p>
              <p className="sub">
                {anak.posyandu}
                {anak.namaWali ? ` · Wali: ${anak.namaWali}` : ''}
              </p>
            </div>
            {hasil ? (
              <StatusBadge
                label={hasil.alertLabel}
                status={alertKeStatus(hasil.alert)}
              />
            ) : null}
          </div>
        </div>

        {!kunjungan || !hasil ? (
          <div className="card">
            <p className="h3">Belum ada hasil pengukuran</p>
            <p className="sub">Catat kunjungan pertama untuk melihat z-score dan grafik.</p>
            <div style={{ marginTop: 12 }}>
              <Button onClick={() => navigate(`/kader/kunjungan/${anak.id}`)}>
                Catat kunjungan
              </Button>
            </div>
          </div>
        ) : (
          <>
            {hasil.alert === 'konsultasi' ? (
              <div className={alertKelas} role="alert">
                <div className="row row--between" style={{ alignItems: 'flex-start' }}>
                  <strong>{hasil.alertLabel}</strong>
                  <span className="sub" style={{ color: 'inherit' }}>
                    {formatTanggalPanjang(kunjungan.tanggalUkur)}
                  </span>
                </div>
                <span>{hasil.kalimat}</span>
                <span className="body-sm" style={{ fontWeight: 600 }}>
                  Tindak lanjut: {hasil.langkahBerikutnya}
                </span>
              </div>
            ) : (
              <div className={alertKelas}>
                <strong>{hasil.alertLabel}</strong>
                <span>{hasil.kalimat}</span>
                <span className="body-sm" style={{ fontWeight: 600 }}>
                  Tindak lanjut: {hasil.langkahBerikutnya}
                </span>
              </div>
            )}

            <div className="result-grid">
              <div className="result-col result-col--kiri">
              <section className="card stack result-zscore" aria-label="Indeks z-score" style={{ gap: 0 }}>
                  <div className="row row--between" style={{ marginBottom: 8 }}>
                    <h2 className="h2">Indeks z-score</h2>
                    <span className="pill">{hasil.versiTabel}</span>
                  </div>
                  {hasil.indeks.map((indeks) => (
                    <div key={indeks.kunci} className="zrow">
                      <div>
                        <p className="zrow__index">{indeks.label}</p>
                        <p className="body-sm">{indeks.kategori}</p>
                      </div>
                      <div className="zrow__meta">
                        <StatusBadge
                          label={indeks.statusLabel}
                          status={indeks.status as 'ok' | 'warn' | 'danger' | 'over'}
                          size="sm"
                        />
                        <span className="zrow__value">z = {indeks.zTeks}</span>
                      </div>
                    </div>
                  ))}
                  <p className="sub" style={{ marginTop: 12 }}>
                    Diukur {formatTanggalPanjang(kunjungan.tanggalUkur)} · {formatKg(kunjungan.beratKg)}{' '}
                    · {formatCm(kunjungan.tinggiCm)} · {labelCaraUkur(kunjungan.caraUkur)} ·{' '}
                    {labelKondisi(kunjungan.kondisi)}
                  </p>
                  <div className="zscore-legend">
                    <p className="sub" style={{ fontWeight: 600 }}>Cara membaca z-score</p>
                    <p className="sub">
                      Z-score membandingkan berat/tinggi badan anak dengan standar WHO untuk usianya.
                    </p>
                    <ul className="zscore-legend__list">
                      <li><StatusBadge label="Normal" status="ok" size="sm" /><span>−2 s.d. +2 SD</span></li>
                      <li><StatusBadge label="Perlu pemantauan" status="warn" size="sm" /><span>−3 s.d. &lt; −2 SD</span></li>
                      <li><StatusBadge label="Perlu konsultasi" status="danger" size="sm" /><span>&lt; −3 SD</span></li>
                    </ul>
                    <p className="sub">BB/U berat menurut umur · TB/U tinggi menurut umur · BB/TB berat menurut tinggi.</p>
                  </div>
              </section>

              <section className="card stack result-grafik">
                  <div className="row row--between">
                    <h2 className="h2">Grafik BB/U</h2>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setTampilTabel((v) => !v)}
                      aria-expanded={tampilTabel}
                    >
                      {tampilTabel ? 'Sembunyikan tabel' : 'Lihat tabel'}
                    </Button>
                  </div>
                  <GrowthChart grafik={data.grafik} />
                  {tampilTabel ? (
                    <div className="table-wrap">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Tanggal</th>
                            <th>Berat</th>
                            <th>Tinggi</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.riwayat.map((r) => (
                            <tr key={r.id}>
                              <td>{formatTanggalPanjang(r.tanggalUkur)}</td>
                              <td>{formatKg(r.beratKg)}</td>
                              <td>{formatCm(r.tinggiCm)}</td>
                              <td>{r.alertLabel}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
              </section>
              </div>

              <div className="result-col">
              <section className="card stack result-tindak" aria-label="Tindak lanjut">
                {data.eskalasi ? (
                  <>
                    <div className="row row--between">
                      <h2 className="h2">Eskalasi aktif</h2>
                      <StatusBadge
                        label={data.eskalasi.statusLabel}
                        status={statusKasusKeBadge(data.eskalasi.status)}
                        size="sm"
                      />
                    </div>
                    <p className="body-sm">
                      Kasus <strong>{data.eskalasi.kode}</strong> diajukan{' '}
                      {formatTanggalJam(data.eskalasi.diajukanPada)}.
                    </p>
                    <div className={styles.cardActions}>
                      <Button
                        size="sm"
                        onClick={() => navigate(`/kader/eskalasi/status/${data.eskalasi?.id}`)}
                      >
                        Lihat status eskalasi
                      </Button>
                    </div>
                  </>
                ) : data.belumDieskalasi ? (
                  <>
                    <h2 className="h2">Perlu eskalasi ke Konsulen</h2>
                    <p className="body-sm">
                      Hasil Growth Alert anak ini berstatus <strong>Konsultasi</strong> dan belum
                      diajukan ke Konsulen. Ajukan eskalasi agar Konsulen dapat menelaah kasus.
                    </p>
                    <Button onClick={() => navigate(`/kader/eskalasi/${anak.id}`)}>
                      Ajukan eskalasi
                    </Button>
                  </>
                ) : (
                  <>
                    <h2 className="h2">Tindak lanjut</h2>
                    <p className="body-sm">
                      {hasil.alert === 'aman'
                        ? 'Status anak aman. Lanjutkan pemantauan rutin di Posyandu.'
                        : 'Anak masuk daftar pemantauan. Jadwalkan kunjungan berikutnya.'}
                    </p>
                    <div className={styles.cardActions}>
                      <Button
                        size="sm"
                        onClick={() => navigate(`/kader/rekomendasi/${anak.id}`)}
                      >
                        Susun Rekomendasi Gizi
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => navigate(`/kader/kunjungan/${anak.id}`)}
                      >
                        Catat kunjungan baru
                      </Button>
                    </div>
                  </>
                )}
              </section>

              <section className="card stack result-riwayat">
                  <h2 className="h2">Riwayat kunjungan</h2>
                  {data.riwayat.length === 0 ? (
                    <p className="sub">Belum ada riwayat.</p>
                  ) : (
                    <div className="table-wrap">
                      <table className="table table--stack">
                        <thead>
                          <tr>
                            <th>Tanggal</th>
                            <th>BB</th>
                            <th>TB</th>
                            <th>Status</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {riwayatUrut.map((r) => {
                            const aktif = kunjungan?.id === r.id;
                            return (
                              <tr key={r.id} className={aktif ? 'table__row--active' : undefined}>
                                <td data-label="Tanggal">{formatTanggalPanjang(r.tanggalUkur)}</td>
                                <td data-label="BB">{formatKg(r.beratKg)}</td>
                                <td data-label="TB">{formatCm(r.tinggiCm)}</td>
                                <td data-label="Status">{r.alertLabel}</td>
                                <td>
                                  {aktif ? (
                                    <StatusBadge label="Ditampilkan" status="info" size="sm" />
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={() =>
                                        navigate(`/kader/hasil/${anak.id}?kunjungan=${r.id}`)
                                      }
                                    >
                                      Lihat
                                    </Button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
              </section>
              </div>
            </div>
          </>
        )}
      </div>

      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </AppLayout>
  );
}
