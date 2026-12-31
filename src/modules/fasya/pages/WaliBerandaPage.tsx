import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, ChevronRight, MessageSquare, ShieldAlert } from 'lucide-react';
import { AppLayout, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { waliApi } from '../../../core/endpoints';
import { waliNav } from '../../../core/navigation';
import {
  formatKg,
  formatCm,
  formatTanggalIso,
  formatTanggalPanjang,
  hariIniIso,
  labelStatusConsent,
  statusConsentKeBadge,
} from '../../../core/format';
import type { WaliDashboard } from '../../../core/types';
import { useWaliAnak } from '../useWaliAnak';

function selisihHari(dari: string, ke: string): number {
  const a = new Date(dari + 'T00:00:00Z').getTime();
  const b = new Date(ke + 'T00:00:00Z').getTime();
  return Math.round((b - a) / 86400000);
}

// SD-09 / UC-08 — Beranda Orang Tua/Wali: status anak, pengingat, pesan Kader.
export function WaliBerandaPage() {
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
      const res = await waliApi.dashboard(idAnak);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data anak.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [idAnak]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const terbaru = data?.kunjungan ?? null;
  const sebelumnya = data && data.riwayat.length > 1 ? data.riwayat[1] : null;
  const deltaBerat = terbaru && sebelumnya ? terbaru.beratKg - sebelumnya.beratKg : null;
  const deltaTinggi = terbaru && sebelumnya ? terbaru.tinggiCm - sebelumnya.tinggiCm : null;
  const sisaHari = data?.reminder ? selisihHari(hariIniIso(), data.reminder.tanggalPosyandu) : null;

  return (
    <AppLayout
      title="Anak saya"
      roleLabel="Orang Tua/Wali"
      nav={waliNav}
      userName={user?.nama ?? 'Wali'}
      userMeta="Orang Tua/Wali"
      back={false}
    >
      <div className="stack column-narrow">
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
          <Skeleton height={80} />
        ) : errorAnak ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{errorAnak}</span>
          </div>
        ) : !anak ? (
          <div className="card">
            <p className="h3">Belum ada data anak</p>
            <p className="sub">Hubungi Kader Posyandu untuk mendaftarkan anak Anda.</p>
          </div>
        ) : (
          <>
            <section className="card stack" style={{ gap: 10 }}>
              <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                <span className="avatar" aria-hidden="true">{anak.inisial}</span>
                <div className="grow">
                  <h2 className="h2">{anak.nama}</h2>
                  <p className="sub">
                    {anak.umur} · {anak.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · {anak.posyandu}
                  </p>
                </div>
                {terbaru ? (
                  <StatusBadge
                    label={terbaru.alertLabel}
                    status={terbaru.alert === 'konsultasi' ? 'danger' : terbaru.alert === 'pemantauan' ? 'warn' : 'ok'}
                    size="sm"
                  />
                ) : null}
              </div>

              {loading ? (
                <Skeleton height={60} />
              ) : error ? (
                <div className="callout callout--danger" role="alert">
                  <span className="callout__icon" aria-hidden="true">!</span>
                  <span>{error}</span>
                </div>
              ) : data?.aksesTerbatas ? (
                <div className="stack" style={{ gap: 10 }}>
                  <div className="callout callout--warn">
                    <span className="callout__icon" aria-hidden="true"><ShieldAlert size={14} /></span>
                    <span>
                      Data pertumbuhan terkunci karena consent berstatus{' '}
                      <strong>{labelStatusConsent(data.consent?.status)}</strong>.
                      {data.consent?.status === 'diajukan_hapus'
                        ? ' Permintaan hapus data sedang menunggu Kader.'
                        : ' Berikan consent untuk membuka data.'}
                    </span>
                  </div>
                  <div>
                    <Link className="btn btn--block" to={`/wali/consent?anak=${anak.id}`}>
                      Buka consent &amp; hak data
                    </Link>
                  </div>
                </div>
              ) : terbaru ? (
                <>
                  <p className="sub">
                    Pengukuran terakhir {formatTanggalPanjang(terbaru.tanggalUkur)} · {terbaru.alertLabel}
                  </p>
                  <p className="body-sm">{terbaru.kalimat}</p>
                  <div className="stats stats--3">
                    <div className="stat">
                      <span className="stat__value">{formatKg(terbaru.beratKg)}</span>
                      <span className="stat__label">Berat badan</span>
                      <span className="sub">
                        {deltaBerat === null
                          ? '—'
                          : deltaBerat === 0
                            ? 'Sama dengan bulan lalu'
                            : `${deltaBerat > 0 ? 'Naik' : 'Turun'} ${Math.abs(deltaBerat).toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg dari bulan lalu`}
                      </span>
                    </div>
                    <div className="stat">
                      <span className="stat__value">{formatCm(terbaru.tinggiCm)}</span>
                      <span className="stat__label">Tinggi badan</span>
                      <span className="sub">
                        {deltaTinggi === null
                          ? '—'
                          : deltaTinggi === 0
                            ? 'Sama dengan bulan lalu'
                            : `Naik ${deltaTinggi.toLocaleString('id-ID', { maximumFractionDigits: 1 })} cm dari bulan lalu`}
                      </span>
                    </div>
                    <div className="stat">
                      <span className="stat__value">{data?.riwayat.length ?? 0}</span>
                      <span className="stat__label">Total kunjungan</span>
                      <span className="sub">Tercatat sejak pertama</span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="sub">Belum ada pengukuran. Ikuti jadwal Posyandu berikutnya.</p>
              )}
            </section>

            {data && !data.aksesTerbatas ? (
              <>
                {/* jadwal Posyandu berikutnya selalu tampil; disorot bila ≤ 3 hari lagi */}
                {data.reminder && sisaHari !== null && sisaHari >= 0 ? (
                  <section
                    className={'card stack jadwal' + (sisaHari <= 3 ? ' jadwal--segera' : '')}
                    style={{ gap: 8 }}
                    aria-label="Jadwal Posyandu berikutnya"
                  >
                    <div className="row row--between">
                      <div className="row">
                        <CalendarClock size={20} aria-hidden="true" color="var(--primary)" />
                        <h2 className="h3">Posyandu berikutnya</h2>
                      </div>
                      <span className={'pill' + (sisaHari === 0 ? ' pill--ok' : sisaHari <= 3 ? ' pill--warn' : '')}>
                        {sisaHari === 0 ? 'Hari ini' : sisaHari === 1 ? 'Besok' : `${sisaHari} hari lagi`}
                      </span>
                    </div>
                    <p className="body-sm">
                      {formatTanggalIso(data.reminder.tanggalPosyandu)} pukul {data.reminder.jam ?? '08:00'} ·{' '}
                      {anak.posyandu}
                    </p>
                    <p className="sub">
                      {sisaHari <= 3
                        ? 'Siapkan buku KIA dan datang tepat waktu untuk penimbangan rutin.'
                        : 'Penimbangan rutin dilakukan setiap bulan; datanglah sesuai jadwal.'}
                    </p>
                  </section>
                ) : null}

                {data.pesanKader ? (
                  <section className="card stack" style={{ gap: 8 }}>
                    <div className="row">
                      <MessageSquare size={20} aria-hidden="true" color="var(--primary)" />
                      <h2 className="h3">Pesan Kader</h2>
                    </div>
                    <p className="body-sm">&ldquo;{data.pesanKader.pesan}&rdquo;</p>
                    <p className="sub">
                      {data.pesanKader.namaKader ?? 'Kader'} (Kader) · {formatTanggalPanjang(data.pesanKader.dibuatPada)}
                    </p>
                  </section>
                ) : null}

                <div className="stack">
                  <Link className="card card--clickable" to={`/wali/riwayat?anak=${anak.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="grow">
                      <p className="body-sm" style={{ fontWeight: 600 }}>Lihat perkembangan</p>
                      <p className="sub">Riwayat pengukuran dan status gizi anak</p>
                    </div>
                    <ChevronRight size={20} aria-hidden="true" />
                  </Link>
                  <Link className="card card--clickable" to={`/wali/grafik?anak=${anak.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="grow">
                      <p className="body-sm" style={{ fontWeight: 600 }}>Grafik pertumbuhan</p>
                      <p className="sub">BB/U, TB/U, dan BB/TB beserta tabel</p>
                    </div>
                    <ChevronRight size={20} aria-hidden="true" />
                  </Link>
                  <Link className="card card--clickable" to={`/wali/consent?anak=${anak.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="grow">
                      <p className="body-sm" style={{ fontWeight: 600 }}>Consent &amp; hak data</p>
                      <p className="sub">
                        Status: {labelStatusConsent(data.consent?.status)}
                      </p>
                    </div>
                    <StatusBadge label={labelStatusConsent(data.consent?.status)} status={statusConsentKeBadge(data.consent?.status)} size="sm" />
                  </Link>
                </div>
              </>
            ) : null}

            <p className="sub" style={{ textAlign: 'center' }}>
              Semua data berasal dari Posyandu dan bersifat informatif, bukan diagnosis.
            </p>
          </>
        )}
      </div>
    </AppLayout>
  );
}
