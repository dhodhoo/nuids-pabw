import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, FileText, Printer, ShieldCheck, Utensils } from 'lucide-react';
import { AppLayout, Button, ConfirmDialog, GrowthChart, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { eskalasiApi, rekomendasiApi } from '../../../core/endpoints';
import { konsulenNav } from '../../../core/navigation';
import type { AntreanKonsulenResponse, DetailKasus, Rekomendasi } from '../../../core/types';
import { ridhoApi } from '../api';
import {
  alertKeStatus,
  formatCm,
  formatKg,
  formatRupiah,
  formatTanggalJam,
  formatTanggalPanjang,
  labelStatusRekomendasi,
  labelWaktuMakan,
  statusKasusKeBadge,
  statusRekomendasiKeBadge,
} from '../../../core/format';
import styles from '../ridho.module.css';

type Tab = 'eskalasi' | 'validasi';

// SD-06 / SD-07 / SD-08 / SD-04 — Halaman tinjauan Konsulen:
// tab Eskalasi (terima, verifikasi, catatan/data, keputusan, dokumen) dan
// tab Validasi (setujui / tolak rekomendasi gizi Kader).
export function ReviewQueuePage() {
  const { user } = useAuth();
  const [search, setSearch] = useSearchParams();
  const tab: Tab = search.get('tab') === 'validasi' ? 'validasi' : 'eskalasi';
  const idKasusDipilih = search.get('kasus');
  const idRekDipilih = search.get('rekomendasi');

  const [antrean, setAntrean] = useState<AntreanKonsulenResponse | null>(null);
  const [loadingAntrean, setLoadingAntrean] = useState(true);
  const [errorAntrean, setErrorAntrean] = useState('');

  const [detail, setDetail] = useState<DetailKasus | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [errorDetail, setErrorDetail] = useState('');

  const [antreanRek, setAntreanRek] = useState<Rekomendasi[]>([]);
  const [loadingRek, setLoadingRek] = useState(true);
  const [errorRek, setErrorRek] = useState('');
  const [detailRek, setDetailRek] = useState<Rekomendasi | null>(null);
  const [loadingDetailRek, setLoadingDetailRek] = useState(false);

  const [proses, setProses] = useState('');
  const [catatan, setCatatan] = useState('');
  const [galatCatatan, setGalatCatatan] = useState('');
  const [mintaData, setMintaData] = useState('');
  const [galatMintaData, setGalatMintaData] = useState('');
  const [verifCatatan, setVerifCatatan] = useState('');
  const [jenisKeputusan, setJenisKeputusan] = useState<'rujuk_dsa' | 'tangani_posyandu'>('rujuk_dsa');
  const [alasanKeputusan, setAlasanKeputusan] = useState('');
  const [instruksiKeputusan, setInstruksiKeputusan] = useState('');
  const [galatKeputusan, setGalatKeputusan] = useState('');
  const [galatAksi, setGalatAksi] = useState('');
  const [dialogTolak, setDialogTolak] = useState(false);
  const [alasanTolak, setAlasanTolak] = useState('');
  const [galatTolak, setGalatTolak] = useState('');
  const [toast, setToast] = useState('');

  const muatAntrean = useCallback(async () => {
    setLoadingAntrean(true);
    setErrorAntrean('');
    try {
      const res = await ridhoApi.antreanKonsulen();
      setAntrean(res);
    } catch (err) {
      setErrorAntrean(err instanceof Error ? err.message : 'Gagal memuat antrean kasus.');
    } finally {
      setLoadingAntrean(false);
    }
  }, []);

  const muatAntreanRek = useCallback(async () => {
    setLoadingRek(true);
    setErrorRek('');
    try {
      const res = await rekomendasiApi.antreanValidasi();
      setAntreanRek(res.items);
    } catch (err) {
      setErrorRek(err instanceof Error ? err.message : 'Gagal memuat antrean validasi.');
    } finally {
      setLoadingRek(false);
    }
  }, []);

  const muatDetail = useCallback(async (idKasus: string) => {
    setLoadingDetail(true);
    setErrorDetail('');
    try {
      setDetail(await ridhoApi.detailKasus(idKasus));
    } catch (err) {
      setDetail(null);
      setErrorDetail(err instanceof Error ? err.message : 'Gagal memuat detail kasus.');
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  const muatDetailRek = useCallback(async (id: string) => {
    setLoadingDetailRek(true);
    try {
      setDetailRek(await rekomendasiApi.detailValidasi(id));
    } catch {
      setDetailRek(null);
    } finally {
      setLoadingDetailRek(false);
    }
  }, []);

  useEffect(() => {
    void muatAntrean();
    void muatAntreanRek();
  }, [muatAntrean, muatAntreanRek]);

  useEffect(() => {
    if (idKasusDipilih) {
      setCatatan('');
      setGalatCatatan('');
      setMintaData('');
      setGalatMintaData('');
      setVerifCatatan('');
      setGalatKeputusan('');
      setGalatAksi('');
      void muatDetail(idKasusDipilih);
    } else {
      setDetail(null);
    }
  }, [idKasusDipilih, muatDetail]);

  useEffect(() => {
    if (idRekDipilih) {
      setGalatTolak('');
      setAlasanTolak('');
      void muatDetailRek(idRekDipilih);
    } else {
      setDetailRek(null);
    }
  }, [idRekDipilih, muatDetailRek]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  function pilihKasus(id: string) {
    setSearch({ tab: 'eskalasi', kasus: id });
    if (window.matchMedia('(max-width: 767px)').matches) {
      setTimeout(() => document.getElementById('panel-kasus')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  }

  function pilihRek(id: string) {
    setSearch({ tab: 'validasi', rekomendasi: id });
    if (window.matchMedia('(max-width: 767px)').matches) {
      setTimeout(() => document.getElementById('panel-rek')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  }

  async function terimaKasus() {
    if (!idKasusDipilih) return;
    setProses('terima');
    setErrorDetail('');
    try {
      const res = await ridhoApi.terimaKasus(idKasusDipilih);
      setToast(res.sudahDiterima ? 'Kasus sudah Anda terima sebelumnya.' : `Kasus ${res.kode} diterima. Status: ${res.statusLabel}.`);
      await Promise.all([muatAntrean(), muatDetail(idKasusDipilih)]);
    } catch (err) {
      setErrorDetail(err instanceof Error ? err.message : 'Gagal menerima kasus.');
    } finally {
      setProses('');
    }
  }

  async function simpanCatatan() {
    if (!idKasusDipilih) return;
    const teks = catatan.trim();
    if (teks.length < 5) {
      setGalatCatatan('Catatan telaah minimal 5 karakter.');
      return;
    }
    if (teks.length > 500) {
      setGalatCatatan('Catatan telaah maksimal 500 karakter.');
      return;
    }
    setGalatCatatan('');
    setProses('catatan');
    try {
      await ridhoApi.simpanCatatanTelaah(idKasusDipilih, teks);
      setCatatan('');
      setToast('Catatan telaah tersimpan.');
      await muatDetail(idKasusDipilih);
    } catch (err) {
      setGalatCatatan(err instanceof Error ? err.message : 'Gagal menyimpan catatan.');
    } finally {
      setProses('');
    }
  }

  async function kirimMintaData() {
    if (!idKasusDipilih) return;
    const teks = mintaData.trim();
    if (teks.length < 5) {
      setGalatMintaData('Permintaan data minimal 5 karakter.');
      return;
    }
    if (teks.length > 300) {
      setGalatMintaData('Permintaan data maksimal 300 karakter.');
      return;
    }
    setGalatMintaData('');
    setProses('minta');
    try {
      await ridhoApi.mintaDataTambahan(idKasusDipilih, teks);
      setMintaData('');
      setToast('Permintaan data dikirim ke Kader. Status kasus menjadi Menunggu Data.');
      await Promise.all([muatAntrean(), muatDetail(idKasusDipilih)]);
    } catch (err) {
      setGalatMintaData(err instanceof Error ? err.message : 'Gagal meminta data tambahan.');
    } finally {
      setProses('');
    }
  }

  async function verifikasi(status: 'valid' | 'perlu_ukur_ulang') {
    if (!idKasusDipilih) return;
    setGalatAksi('');
    setProses(status);
    try {
      const res = await eskalasiApi.verifikasi(idKasusDipilih, status, verifCatatan.trim() || undefined);
      setDetail(res);
      setVerifCatatan('');
      setToast(
        status === 'valid'
          ? 'Hasil ukur dinyatakan valid. Kasus siap diputuskan.'
          : 'Konsulen meminta ukur ulang. Kader mendapat notifikasi.',
      );
      await muatAntrean();
    } catch (err) {
      setGalatAksi(err instanceof Error ? err.message : 'Gagal menyimpan verifikasi.');
    } finally {
      setProses('');
    }
  }

  async function tetapkanKeputusan() {
    if (!idKasusDipilih) return;
    setGalatKeputusan('');
    if (alasanKeputusan.trim().length < 10) {
      setGalatKeputusan('Alasan keputusan minimal 10 karakter.');
      return;
    }
    setProses('keputusan');
    try {
      const res = await eskalasiApi.keputusan(idKasusDipilih, {
        jenis: jenisKeputusan,
        alasan: alasanKeputusan.trim(),
        instruksi: instruksiKeputusan.trim() || undefined,
      });
      setDetail(res);
      setAlasanKeputusan('');
      setInstruksiKeputusan('');
      setToast('Keputusan ditetapkan. Kasus selesai dan Kader/Wali mendapat notifikasi.');
      await muatAntrean();
    } catch (err) {
      setGalatKeputusan(err instanceof Error ? err.message : 'Gagal menetapkan keputusan.');
    } finally {
      setProses('');
    }
  }

  async function unduhDokumen() {
    if (!idKasusDipilih) return;
    setProses('unduh');
    setGalatAksi('');
    try {
      await eskalasiApi.unduhDokumen(idKasusDipilih);
    } catch (err) {
      setGalatAksi(err instanceof Error ? err.message : 'Gagal mengunduh dokumen.');
    } finally {
      setProses('');
    }
  }

  async function setujuiRek() {
    if (!idRekDipilih) return;
    setProses('setujui');
    setGalatTolak('');
    try {
      const res = await rekomendasiApi.setujui(idRekDipilih);
      setDetailRek(res);
      setToast('Rekomendasi disetujui dan diterbitkan untuk wali.');
      await Promise.all([muatAntreanRek(), muatAntrean()]);
    } catch (err) {
      setGalatTolak(err instanceof Error ? err.message : 'Gagal menyetujui rekomendasi.');
    } finally {
      setProses('');
    }
  }

  async function tolakRek() {
    if (!idRekDipilih) return;
    if (alasanTolak.trim().length < 20) {
      setGalatTolak('Alasan penolakan minimal 20 karakter.');
      return;
    }
    setProses('tolak');
    try {
      const res = await rekomendasiApi.tolak(idRekDipilih, alasanTolak.trim());
      setDetailRek(res);
      setDialogTolak(false);
      setAlasanTolak('');
      setToast('Permintaan revisi dikirim ke Kader.');
      await muatAntreanRek();
    } catch (err) {
      setGalatTolak(err instanceof ApiError ? err.message : 'Gagal menolak rekomendasi.');
    } finally {
      setProses('');
    }
  }

  const items = antrean?.items ?? [];
  const kasus = detail?.kasus ?? null;
  const totalEskalasi = antrean?.ringkasan.total ?? 0;
  const totalValidasi = antreanRek.length;

  return (
    <AppLayout
      title="Tinjauan kasus"
      roleLabel="Konsulen Posyandu"
      nav={konsulenNav}
      userName={user?.nama ?? 'Konsulen'}
      userMeta={user?.nomorSip ? `Konsulen · ${user.nomorSip}` : 'Konsulen'}
      back={false}
    >
      <div className="stack">
        <div className="row row--between" style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <h1 className="h1">Tinjauan kasus</h1>
            <p className="sub">
              {antrean
                ? `${antrean.ringkasan.total} kasus aktif · ${antrean.ringkasan.menungguTelaah} menunggu telaah · ${antrean.ringkasan.dalamTelaah} dalam telaah · ${antrean.ringkasan.siapDiputuskan ?? 0} siap diputuskan`
                : 'Memuat antrean…'}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void muatAntrean();
              void muatAntreanRek();
              if (idKasusDipilih) void muatDetail(idKasusDipilih);
              if (idRekDipilih) void muatDetailRek(idRekDipilih);
            }}
            loading={loadingAntrean}
            loadingLabel="Memuat…"
          >
            Muat ulang
          </Button>
        </div>

        <div className="tablist" role="tablist" aria-label="Jenis tinjauan">
          <button
            type="button"
            role="tab"
            className="tablist__btn"
            aria-selected={tab === 'eskalasi'}
            onClick={() => setSearch({ tab: 'eskalasi' })}
          >
            Eskalasi ({totalEskalasi})
          </button>
          <button
            type="button"
            role="tab"
            className="tablist__btn"
            aria-selected={tab === 'validasi'}
            onClick={() => setSearch({ tab: 'validasi' })}
          >
            Validasi ({totalValidasi})
          </button>
        </div>

        {tab === 'eskalasi' ? (
          <>
            {errorAntrean ? (
              <div className="alertbanner" role="alert">
                <strong>Gagal memuat antrean</strong>
                <span>{errorAntrean}</span>
                <div>
                  <Button size="sm" variant="secondary" onClick={() => void muatAntrean()}>Coba lagi</Button>
                </div>
              </div>
            ) : null}

            <div className={'review' + (idKasusDipilih ? ' ' + styles.reviewDetail : '')}>
              <div className="queue" aria-label="Antrean kasus eskalasi">
                {loadingAntrean && !antrean ? (
                  <>
                    <div className="skeleton" style={{ height: 92 }} />
                    <div className="skeleton" style={{ height: 92 }} />
                    <div className="skeleton" style={{ height: 92 }} />
                  </>
                ) : items.length === 0 ? (
                  <div className="card">
                    <p className="h3">Tidak ada kasus aktif</p>
                    <p className="sub">Semua kasus eskalasi di Posyandu binaan sudah ditangani.</p>
                  </div>
                ) : (
                  items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="queue__row"
                      aria-current={idKasusDipilih === item.id ? 'true' : undefined}
                      onClick={() => pilihKasus(item.id)}
                    >
                      <span className="avatar avatar--sm" aria-hidden="true">{item.anak.inisial}</span>
                      <span className="grow">
                        <span className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
                          <span className="body-sm" style={{ fontWeight: 600 }}>{item.anak.nama}</span>
                          <StatusBadge label={item.statusLabel} status={statusKasusKeBadge(item.status)} size="sm" />
                        </span>
                        <span className="sub" style={{ display: 'block' }}>{item.kode} · {item.anak.umur}</span>
                        <span className="sub" style={{ display: 'block' }}>
                          Diajukan {formatTanggalJam(item.diajukanPada)} · Kader {item.namaKader ?? '-'}
                        </span>
                        <span style={{ display: 'block', marginTop: 6 }}>
                          <StatusBadge label={item.kunjungan.alertLabel} status={alertKeStatus(item.kunjungan.alert)} size="sm" />
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>

              <div className="panel" id="panel-kasus">
                {idKasusDipilih ? (
                  <div className={styles.onlyMobile}>
                    <Button variant="secondary" size="sm" onClick={() => setSearch({ tab: 'eskalasi' })}>
                      Kembali ke daftar kasus
                    </Button>
                  </div>
                ) : null}
                {!idKasusDipilih ? (
                  <div className="stack">
                    <h2 className="h2">Pilih kasus dari antrean</h2>
                    <p className="sub">
                      Pilih salah satu kasus di daftar untuk melihat hasil pertumbuhan anak, catatan klinis
                      Kader, memverifikasi hasil ukur, dan menetapkan keputusan.
                    </p>
                  </div>
                ) : loadingDetail && !detail ? (
                  <div className="stack">
                    <div className="skeleton" style={{ height: 40 }} />
                    <div className="skeleton" style={{ height: 180 }} />
                    <div className="skeleton" style={{ height: 180 }} />
                  </div>
                ) : errorDetail && !detail ? (
                  <div className="alertbanner" role="alert">
                    <strong>Gagal memuat detail kasus</strong>
                    <span>{errorDetail}</span>
                    <div>
                      <Button size="sm" variant="secondary" onClick={() => idKasusDipilih && void muatDetail(idKasusDipilih)}>Coba lagi</Button>
                    </div>
                  </div>
                ) : detail && kasus ? (
                  <>
                    <div className="panel__head">
                      <div>
                        <p className="sub">{kasus.kode}</p>
                        <h2 className="h2">{detail.anak.nama}</h2>
                        <p className="sub">
                          {detail.anak.umur} · {detail.anak.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · Ibu{' '}
                          {detail.anak.namaIbu ?? '-'} · {detail.anak.posyandu}
                        </p>
                      </div>
                      <div className="stack" style={{ alignItems: 'flex-end', gap: 6 }}>
                        <StatusBadge label={kasus.statusLabel} status={statusKasusKeBadge(kasus.status)} />
                        {kasus.status === 'menunggu_telaah' ? (
                          <Button size="sm" onClick={() => void terimaKasus()} loading={proses === 'terima'} loadingLabel="Menerima…">
                            Mulai telaah
                          </Button>
                        ) : null}
                      </div>
                    </div>

                    {errorDetail || galatAksi ? (
                      <div className="alertbanner" role="alert">
                        <span>{errorDetail || galatAksi}</span>
                      </div>
                    ) : null}

                    {detail.hasil && detail.kunjungan ? (
                      <div className={detail.hasil.alert === 'konsultasi' ? 'alertbanner' : detail.hasil.alert === 'pemantauan' ? 'alertbanner alertbanner--warn' : 'alertbanner alertbanner--info'}>
                        <div className="row row--between" style={{ alignItems: 'flex-start' }}>
                          <strong>{detail.hasil.alertLabel}</strong>
                          <span className="sub" style={{ color: 'inherit' }}>{formatTanggalPanjang(detail.kunjungan.tanggalUkur)}</span>
                        </div>
                        <span>{detail.hasil.kalimat}</span>
                        <span className="body-sm" style={{ fontWeight: 600 }}>Tindak lanjut: {detail.hasil.langkahBerikutnya}</span>
                      </div>
                    ) : null}

                    {kasus.status === 'menunggu_telaah' ? (
                      <div className="callout callout--info">
                        <span className="callout__icon" aria-hidden="true">i</span>
                        <span>Kasus menunggu diterima. Tekan <strong>Mulai telaah</strong> agar status menjadi Dalam Telaah.</span>
                      </div>
                    ) : null}

                    <div className="panel__section">
                      <h3 className="h3">Catatan klinis Kader</h3>
                      <div className={styles.mutedBox}>{kasus.catatanKlinis}</div>
                      <p className="sub">
                        Diajukan {formatTanggalJam(kasus.diajukanPada)} oleh Kader {kasus.kader.nama ?? '-'}
                        {kasus.diterimaPada ? ` · Diterima ${formatTanggalJam(kasus.diterimaPada)}${kasus.konsulen?.nama ? ` oleh ${kasus.konsulen.nama}` : ''}` : ''}
                        {kasus.selesaiPada ? ` · Selesai ${formatTanggalJam(kasus.selesaiPada)}` : ''}
                      </p>
                    </div>

                    {detail.kunjungan ? (
                      <div className="panel__section">
                        <h3 className="h3">Verifikasi hasil ukur</h3>
                        <p className="body-sm">
                          {formatTanggalPanjang(detail.kunjungan.tanggalUkur)} · {formatKg(detail.kunjungan.beratKg)} · {formatCm(detail.kunjungan.tinggiCm)} · diukur oleh Kader {kasus.kader.nama ?? '-'}
                        </p>
                        {detail.riwayat.length > 1 ? (
                          <p className="sub">
                            Kunjungan sebelumnya:{' '}
                            {(() => {
                              const prev = [...detail.riwayat].reverse().find((r) => r.id !== detail.kunjungan?.id);
                              return prev ? `${formatKg(prev.beratKg)} · ${formatCm(prev.tinggiCm)} (${formatTanggalPanjang(prev.tanggalUkur)})` : '-';
                            })()}
                          </p>
                        ) : null}
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          {detail.kunjungan.indeks.map((indeks) => (
                            <div key={indeks.kunci} className="zrow">
                              <div>
                                <p className="zrow__index">{indeks.label}</p>
                                <p className="body-sm">{indeks.kategori}</p>
                              </div>
                              <div className="zrow__meta">
                                <StatusBadge label={indeks.statusLabel} status={indeks.status as 'ok' | 'warn' | 'danger' | 'over'} size="sm" />
                                <span className="zrow__value">z = {indeks.zTeks}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {detail.verifikasiUkur.length > 0 ? (
                          <div className="stack" style={{ gap: 6 }}>
                            {detail.verifikasiUkur.map((v) => (
                              <div key={v.id} className={styles.mutedBox}>
                                <p className="body-sm" style={{ fontWeight: 600 }}>
                                  {v.status === 'valid' ? 'Hasil ukur dinyatakan valid' : 'Diminta ukur ulang'} · {formatTanggalJam(v.waktu)}
                                </p>
                                {v.catatan ? <p className="sub">{v.catatan}</p> : null}
                                <p className="sub">{v.konsulen ?? 'Konsulen'}</p>
                              </div>
                            ))}
                          </div>
                        ) : null}

                        {kasus.status === 'dalam_telaah' ? (
                          <>
                            <div className="field">
                              <label className="field__label" htmlFor="verifCatatan">Catatan verifikasi (opsional)</label>
                              <div className="field__control">
                                <textarea
                                  id="verifCatatan"
                                  rows={2}
                                  value={verifCatatan}
                                  onChange={(e) => setVerifCatatan(e.target.value)}
                                  placeholder="Contoh: hasil ukur konsisten dengan kunjungan sebelumnya"
                                  maxLength={500}
                                />
                              </div>
                            </div>
                            <div className={styles.cardActions}>
                              <Button size="sm" onClick={() => void verifikasi('valid')} loading={proses === 'valid'} loadingLabel="Menyimpan…">
                                <ShieldCheck size={15} aria-hidden="true" /> Tandai valid
                              </Button>
                              <Button size="sm" variant="secondary" onClick={() => void verifikasi('perlu_ukur_ulang')} loading={proses === 'perlu_ukur_ulang'}>
                                Perlu ukur ulang
                              </Button>
                            </div>
                          </>
                        ) : kasus.status === 'siap_diputuskan' ? (
                          <div className="callout callout--ok">
                            <span className="callout__icon" aria-hidden="true">✓</span>
                            <span>Verifikasi hasil ukur selesai. Kasus <strong>Siap Diputuskan</strong>.</span>
                          </div>
                        ) : kasus.status === 'menunggu_ukur_ulang' ? (
                          <div className="callout callout--warn">
                            <span className="callout__icon" aria-hidden="true">!</span>
                            <span>Menunggu Kader mencatat kunjungan ulang. Setelah kunjungan baru dicatat, kasus kembali ke Dalam Telaah.</span>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="panel__section">
                      <h3 className="h3">Grafik BB/U</h3>
                      <GrowthChart grafik={detail.grafik} />
                    </div>

                    <div className="panel__section">
                      <h3 className="h3">Riwayat kunjungan &amp; z-score</h3>
                      {detail.riwayat.length === 0 ? (
                        <p className="sub">Belum ada riwayat kunjungan.</p>
                      ) : (
                        <div className="table-wrap">
                          <table className="table">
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
                              {[...detail.riwayat].reverse().map((r) => {
                                const ix = (kunci: string) => r.indeks.find((i) => i.kunci === kunci)?.zTeks ?? '-';
                                return (
                                  <tr key={r.id}>
                                    <td>{formatTanggalPanjang(r.tanggalUkur)}</td>
                                    <td>{formatCm(r.tinggiCm)}</td>
                                    <td>{formatKg(r.beratKg)}</td>
                                    <td>{ix('tbu')}</td>
                                    <td>{ix('bbu')}</td>
                                    <td>{ix('bbtb')}</td>
                                    <td>
                                      <StatusBadge label={r.alertLabel} status={alertKeStatus(r.alert)} size="sm" />
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {detail.rekomendasi.length > 0 ? (
                      <div className="panel__section">
                        <h3 className="h3">Rekomendasi gizi</h3>
                        {detail.rekomendasi.map((r) => (
                          <div key={r.id} className={styles.noteItem}>
                            <p className="body-sm">{r.isi}</p>
                            <p className="sub">
                              {labelStatusRekomendasi(r.status)} · {formatTanggalJam(r.dibuatPada)}
                              {r.pesanKader ? ` · Pesan Kader: ${r.pesanKader}` : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <div className="panel__section">
                      <h3 className="h3">Catatan telaah</h3>
                      {detail.catatanTelaah.length === 0 ? (
                        <p className="sub">Belum ada catatan telaah.</p>
                      ) : (
                        detail.catatanTelaah.map((c) => (
                          <div key={c.id} className={styles.noteItem}>
                            <p className="body-sm">{c.isi}</p>
                            <p className="sub">{c.konsulen ?? 'Konsulen'} · {formatTanggalJam(c.waktu)}</p>
                          </div>
                        ))
                      )}
                      {kasus.status === 'dalam_telaah' ? (
                        <>
                          <div className="field">
                            <label className="field__label" htmlFor="catatanTelaah">Tulis catatan telaah</label>
                            <div className={'field__control' + (galatCatatan ? ' field__control--error' : '')}>
                              <textarea
                                id="catatanTelaah"
                                rows={3}
                                value={catatan}
                                onChange={(e) => {
                                  setCatatan(e.target.value);
                                  if (galatCatatan) setGalatCatatan('');
                                }}
                                placeholder="Ringkasan temuan dan rencana tindak lanjut"
                                maxLength={500}
                              />
                            </div>
                            {galatCatatan ? (
                              <p className="field__error" role="alert">{galatCatatan}</p>
                            ) : (
                              <p className="field__helper">{catatan.length}/500 karakter</p>
                            )}
                          </div>
                          <div className={styles.cardActions}>
                            <Button size="sm" onClick={() => void simpanCatatan()} loading={proses === 'catatan'} loadingLabel="Menyimpan…">
                              Simpan catatan
                            </Button>
                          </div>
                        </>
                      ) : null}
                    </div>

                    {detail.permintaanData.length > 0 ? (
                      <div className="panel__section">
                        <h3 className="h3">Permintaan data tambahan</h3>
                        {detail.permintaanData.map((p) => (
                          <div key={p.id} className={styles.noteItem}>
                            <p className="body-sm"><strong>Diminta:</strong> {p.isi}</p>
                            <p className="sub">
                              {formatTanggalJam(p.dibuatPada)} · {p.konsulen ?? 'Konsulen'} ·{' '}
                              {p.status === 'dijawab' ? 'Sudah dijawab' : 'Menunggu jawaban Kader'}
                            </p>
                            {p.jawabanKader ? (
                              <div className={styles.mutedBox}>
                                <p className="sub">Jawaban Kader {p.kader ? `(${p.kader})` : ''}</p>
                                <p className="body-sm">{p.jawabanKader}</p>
                                {p.waktuDijawab ? <p className="sub">{formatTanggalJam(p.waktuDijawab)}</p> : null}
                              </div>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    ) : null}

                    {kasus.status === 'dalam_telaah' ? (
                      <div className="panel__section">
                        <h3 className="h3">Minta data tambahan ke Kader</h3>
                        <div className="field">
                          <label className="field__label" htmlFor="mintaData">Data yang dibutuhkan</label>
                          <div className={'field__control' + (galatMintaData ? ' field__control--error' : '')}>
                            <textarea
                              id="mintaData"
                              rows={3}
                              value={mintaData}
                              onChange={(e) => {
                                setMintaData(e.target.value);
                                if (galatMintaData) setGalatMintaData('');
                              }}
                              placeholder="Contoh: Pola makan dan frekuensi menyusui 3 hari terakhir"
                              maxLength={300}
                            />
                          </div>
                          {galatMintaData ? (
                            <p className="field__error" role="alert">{galatMintaData}</p>
                          ) : (
                            <p className="field__helper">Status kasus akan berubah menjadi Menunggu Data.</p>
                          )}
                        </div>
                        <div className={styles.cardActions}>
                          <Button size="sm" variant="secondary" onClick={() => void kirimMintaData()} loading={proses === 'minta'} loadingLabel="Mengirim…">
                            Minta data tambahan
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {kasus.status === 'siap_diputuskan' ? (
                      <div className="panel__section">
                        <h3 className="h3">Keputusan</h3>
                        <div className="segment" role="group" aria-label="Jenis keputusan">
                          <button
                            type="button"
                            className="segment__item"
                            aria-pressed={jenisKeputusan === 'rujuk_dsa'}
                            onClick={() => setJenisKeputusan('rujuk_dsa')}
                          >
                            Rujuk ke DSA
                          </button>
                          <button
                            type="button"
                            className="segment__item"
                            aria-pressed={jenisKeputusan === 'tangani_posyandu'}
                            onClick={() => setJenisKeputusan('tangani_posyandu')}
                          >
                            Tangani di Posyandu
                          </button>
                        </div>
                        <p className="sub">
                          {jenisKeputusan === 'rujuk_dsa'
                            ? 'Dokter Spesialis Anak — dokumen rujukan digital dibuat otomatis.'
                            : 'Pemantauan rutin — anak masuk daftar pemantauan Kader.'}
                        </p>
                        <div className="field">
                          <label className="field__label" htmlFor="alasanKeputusan">Alasan keputusan</label>
                          <div className={'field__control' + (galatKeputusan ? ' field__control--error' : '')}>
                            <textarea
                              id="alasanKeputusan"
                              rows={3}
                              value={alasanKeputusan}
                              onChange={(e) => {
                                setAlasanKeputusan(e.target.value);
                                if (galatKeputusan) setGalatKeputusan('');
                              }}
                              placeholder="Dasar klinis keputusan (minimal 10 karakter)"
                              maxLength={1000}
                            />
                          </div>
                          {galatKeputusan ? (
                            <p className="field__error" role="alert">{galatKeputusan}</p>
                          ) : null}
                        </div>
                        <div className="field">
                          <label className="field__label" htmlFor="instruksiKeputusan">Instruksi tindak lanjut (opsional)</label>
                          <div className="field__control">
                            <textarea
                              id="instruksiKeputusan"
                              rows={2}
                              value={instruksiKeputusan}
                              onChange={(e) => setInstruksiKeputusan(e.target.value)}
                              placeholder="Contoh: Sampaikan dokumen rujukan, jadwalkan kunjungan ke Puskesmas"
                              maxLength={1000}
                            />
                          </div>
                        </div>
                        <div className={styles.cardActions}>
                          <Button onClick={() => void tetapkanKeputusan()} loading={proses === 'keputusan'} loadingLabel="Menyimpan…">
                            Tetapkan keputusan
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {kasus.status === 'selesai' && detail.keputusan ? (
                      <div className="panel__section">
                        <div className="row row--between">
                          <h3 className="h3">Keputusan Konsulen</h3>
                          <StatusBadge label="Selesai" status="ok" size="sm" />
                        </div>
                        <p className="sub">
                          Selesai {formatTanggalJam(kasus.selesaiPada)} · {detail.keputusan.jenisLabel}
                        </p>
                        <div className={styles.mutedBox}>
                          <p className="body-sm"><strong>Alasan:</strong> {detail.keputusan.alasan}</p>
                          {detail.keputusan.instruksi ? <p className="body-sm" style={{ marginTop: 6 }}><strong>Instruksi:</strong> {detail.keputusan.instruksi}</p> : null}
                          <p className="sub" style={{ marginTop: 6 }}>
                            {detail.keputusan.konsulen.nama ?? 'Konsulen'}
                            {detail.keputusan.konsulen.nomorSip ? ` · ${detail.keputusan.konsulen.nomorSip}` : ''} · {formatTanggalJam(detail.keputusan.waktu)}
                          </p>
                        </div>
                        {detail.keputusan.dokumen ? (
                          <div className="card card--flat stack" style={{ gap: 8 }}>
                            <div className="row">
                              <FileText size={18} aria-hidden="true" color="var(--primary)" />
                              <div className="grow">
                                <p className="body-sm" style={{ fontWeight: 600 }}>Dokumen rujukan digital</p>
                                <p className="sub">
                                  {detail.keputusan.dokumen.nomor} · {formatTanggalPanjang(detail.keputusan.dokumen.tanggal)}
                                </p>
                                <p className="sub">{detail.keputusan.dokumen.tujuan}</p>
                              </div>
                            </div>
                            <div className={styles.cardActions}>
                              <Button size="sm" variant="secondary" onClick={() => window.print()}>
                                <Printer size={15} aria-hidden="true" /> Cetak dokumen
                              </Button>
                              <Button size="sm" onClick={() => void unduhDokumen()} loading={proses === 'unduh'} loadingLabel="Mengunduh…">
                                <Download size={15} aria-hidden="true" /> Unduh PDF
                              </Button>
                            </div>
                          </div>
                        ) : null}
                        <p className="sub">Keputusan sudah dikirim ke Kader dan Wali. Dokumen rujukan dapat diunduh wali.</p>
                      </div>
                    ) : null}

                    <div className="panel__section">
                      <div className={styles.cardActions}>
                        <Button variant="secondary" onClick={() => setSearch({ tab: 'eskalasi' })}>Tutup detail</Button>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </>
        ) : (
          <>
            {errorRek ? (
              <div className="alertbanner" role="alert">
                <strong>Gagal memuat antrean validasi</strong>
                <span>{errorRek}</span>
                <div>
                  <Button size="sm" variant="secondary" onClick={() => void muatAntreanRek()}>Coba lagi</Button>
                </div>
              </div>
            ) : null}
            <div className={'review' + (idRekDipilih ? ' ' + styles.reviewDetail : '')}>
              <div className="queue" aria-label="Antrean validasi rekomendasi">
                {loadingRek && antreanRek.length === 0 ? (
                  <>
                    <div className="skeleton" style={{ height: 92 }} />
                    <div className="skeleton" style={{ height: 92 }} />
                  </>
                ) : antreanRek.length === 0 ? (
                  <div className="card">
                    <p className="h3">Tidak ada draf menunggu validasi</p>
                    <p className="sub">Rekomendasi gizi yang dikirim Kader akan muncul di sini.</p>
                  </div>
                ) : (
                  antreanRek.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="queue__row"
                      aria-current={idRekDipilih === item.id ? 'true' : undefined}
                      onClick={() => pilihRek(item.id)}
                    >
                      <span className="avatar avatar--sm" aria-hidden="true">{item.anak.inisial}</span>
                      <span className="grow">
                        <span className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
                          <span className="body-sm" style={{ fontWeight: 600 }}>{item.anak.nama}</span>
                          <StatusBadge label={labelStatusRekomendasi(item.status)} status={statusRekomendasiKeBadge(item.status)} size="sm" />
                        </span>
                        <span className="sub" style={{ display: 'block' }}>{item.anak.umur} · {item.anak.posyandu}</span>
                        <span className="sub" style={{ display: 'block' }}>Dikirim {formatTanggalJam(item.diperbaruiPada)} · {formatRupiah(item.totalBiaya)}</span>
                      </span>
                    </button>
                  ))
                )}
              </div>

              <div className="panel" id="panel-rek">
                {idRekDipilih ? (
                  <div className={styles.onlyMobile}>
                    <Button variant="secondary" size="sm" onClick={() => setSearch({ tab: 'validasi' })}>
                      Kembali ke daftar validasi
                    </Button>
                  </div>
                ) : null}
                {!idRekDipilih ? (
                  <div className="stack">
                    <h2 className="h2">Pilih rekomendasi dari antrean</h2>
                    <p className="sub">
                      Tinjau isi rekomendasi dan menu harian, lalu setujui untuk diterbitkan ke wali atau minta
                      revisi ke Kader.
                    </p>
                  </div>
                ) : loadingDetailRek && !detailRek ? (
                  <div className="stack">
                    <div className="skeleton" style={{ height: 40 }} />
                    <div className="skeleton" style={{ height: 200 }} />
                  </div>
                ) : !detailRek ? (
                  <div className="alertbanner" role="alert">
                    <span>Gagal memuat detail rekomendasi.</span>
                  </div>
                ) : (
                  <>
                    <div className="panel__head">
                      <div>
                        <p className="sub">Rekomendasi Gizi</p>
                        <h2 className="h2">{detailRek.anak.nama}</h2>
                        <p className="sub">
                          {detailRek.anak.umur} · {detailRek.anak.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · {detailRek.anak.posyandu}
                        </p>
                      </div>
                      <div className="stack" style={{ alignItems: 'flex-end', gap: 6 }}>
                        <StatusBadge label={labelStatusRekomendasi(detailRek.status)} status={statusRekomendasiKeBadge(detailRek.status)} size="sm" />
                        {detailRek.konsulenPosyandu ? (
                          <span className="sub">{detailRek.konsulenPosyandu.nama}</span>
                        ) : null}
                      </div>
                    </div>

                    {detailRek.status === 'terbit' ? (
                      <div className="callout callout--ok">
                        <span className="callout__icon" aria-hidden="true">✓</span>
                        <span>
                          Rekomendasi terpublikasi{detailRek.waktuValidasi ? ` pada ${formatTanggalJam(detailRek.waktuValidasi)}` : ''}. Wali sudah dapat melihat saran dan menu ini.
                        </span>
                      </div>
                    ) : detailRek.status === 'ditolak' ? (
                      <div className="callout callout--danger">
                        <span className="callout__icon" aria-hidden="true">!</span>
                        <span><strong>Ditolak:</strong> {detailRek.alasanPenolakan ?? 'Menunggu revisi Kader.'}</span>
                      </div>
                    ) : (
                      <div className="callout callout--info">
                        <span className="callout__icon" aria-hidden="true">i</span>
                        <span>Draf dari Kader menunggu validasi Anda sebelum dapat dilihat wali.</span>
                      </div>
                    )}

                    <div className="panel__section">
                      <h3 className="h3">Konteks anak</h3>
                      <div className="row" style={{ flexWrap: 'wrap', gap: 16 }}>
                        <div>
                          <p className="sub">Alergi</p>
                          <p className="body-sm" style={{ fontWeight: 600 }}>{detailRek.alergi ?? '-'}</p>
                        </div>
                        <div>
                          <p className="sub">Preferensi</p>
                          <p className="body-sm" style={{ fontWeight: 600 }}>{detailRek.preferensi ?? '-'}</p>
                        </div>
                        <div>
                          <p className="sub">Anggaran harian</p>
                          <p className="body-sm" style={{ fontWeight: 600 }}>{formatRupiah(detailRek.anggaranHarian)}</p>
                        </div>
                        {detailRek.kunjungan ? (
                          <div>
                            <p className="sub">Status gizi</p>
                            <p className="body-sm" style={{ fontWeight: 600 }}>{detailRek.kunjungan.alertLabel} · {detailRek.kunjungan.beratKg} kg · {detailRek.kunjungan.tinggiCm} cm</p>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="panel__section">
                      <h3 className="h3">Isi rekomendasi</h3>
                      <p className="body-sm" style={{ whiteSpace: 'pre-line' }}>{detailRek.isi}</p>
                      {detailRek.pesanKader ? (
                        <div className={styles.mutedBox}>
                          <p className="sub">Pesan Kader untuk wali</p>
                          <p className="body-sm">{detailRek.pesanKader}</p>
                        </div>
                      ) : null}
                      <p className="sub">{detailRek.sangkalan}</p>
                      <p className="sub">
                        Sumber: {detailRek.sumber === 'lokal' ? 'Penyusun lokal' : 'DeepSeek-V3'} · {formatTanggalJam(detailRek.diperbaruiPada)}
                      </p>
                    </div>

                    <div className="panel__section">
                      <div className="row row--between">
                        <h3 className="h3">Smart Meal Planner</h3>
                        <span className="pill" style={{ color: 'var(--ok-fg)' }}>
                          <Utensils size={14} aria-hidden="true" /> Bebas alergen
                        </span>
                      </div>
                      <p className="sub">
                        Menu 1 hari · estimasi <strong>{formatRupiah(detailRek.totalBiaya)}</strong> dari anggaran {formatRupiah(detailRek.anggaranHarian)}
                      </p>
                      {detailRek.catatanKeterbatasan ? (
                        <div className="callout callout--warn">
                          <span className="callout__icon" aria-hidden="true">!</span>
                          <span>{detailRek.catatanKeterbatasan}</span>
                        </div>
                      ) : null}
                      {detailRek.menu.length === 0 ? (
                        <p className="sub">Belum ada menu.</p>
                      ) : (
                        <ul className="list-clean">
                          {detailRek.menu.map((m) => (
                            <li key={m.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                              <div className="row row--between">
                                <span className="pill">{labelWaktuMakan(m.waktuMakan)}</span>
                                <span className="body-sm" style={{ fontWeight: 600 }}>{formatRupiah(m.totalBiaya)}</span>
                              </div>
                              <p className="body-sm" style={{ fontWeight: 600, marginTop: 4 }}>{m.nama}</p>
                              <p className="sub">{m.bahan.map((b) => b.nama).join(' · ')}</p>
                              {m.alasanGizi ? <p className="sub">{m.alasanGizi}</p> : null}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {detailRek.status === 'menunggu_validasi' ? (
                      <div className="panel__section">
                        <div className={styles.cardActions}>
                          <Button onClick={() => void setujuiRek()} loading={proses === 'setujui'} loadingLabel="Menyetujui…">
                            Setujui &amp; terbitkan
                          </Button>
                          <Button
                            variant="danger"
                            onClick={() => {
                              setGalatTolak('');
                              setDialogTolak(true);
                            }}
                          >
                            Tolak
                          </Button>
                        </div>
                        <p className="sub">Persetujuan menerbitkan rekomendasi ke wali dan memberi notifikasi ke Kader.</p>
                      </div>
                    ) : (
                      <div className="panel__section">
                        <div className={styles.cardActions}>
                          <Button variant="secondary" onClick={() => setSearch({ tab: 'validasi' })}>Tutup detail</Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={dialogTolak}
        title="Minta revisi rekomendasi?"
        description="Tuliskan alasan yang jelas agar Kader dapat memperbaiki draf sebelum mengirim ulang."
        confirmLabel="Kirim permintaan revisi ke Kader"
        cancelLabel="Batal"
        tone="danger"
        loading={proses === 'tolak'}
        onConfirm={() => void tolakRek()}
        onCancel={() => {
          if (proses !== 'tolak') setDialogTolak(false);
        }}
      >
        <div className="field" style={{ marginBottom: 0 }}>
          <label className="field__label" htmlFor="alasanTolak">Alasan penolakan (minimal 20 karakter)</label>
          <div className={'field__control' + (galatTolak ? ' field__control--error' : '')}>
            <textarea
              id="alasanTolak"
              rows={3}
              value={alasanTolak}
              onChange={(e) => {
                setAlasanTolak(e.target.value);
                if (galatTolak) setGalatTolak('');
              }}
              placeholder="Contoh: Menu terlalu mahal dan protein hewani kurang bervariasi."
              maxLength={500}
            />
          </div>
          {galatTolak ? (
            <p className="field__error" role="alert">{galatTolak}</p>
          ) : (
            <p className="field__helper">{alasanTolak.trim().length}/20 karakter</p>
          )}
        </div>
      </ConfirmDialog>

      {toast ? (
        <div className="toast" role="status">{toast}</div>
      ) : null}
    </AppLayout>
  );
}
