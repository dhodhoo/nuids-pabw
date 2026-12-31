import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { AppLayout, Button, ConfirmDialog, Skeleton, StatusBadge, Toast } from '../../../components';
import { useDialogA11y } from '../../../components/useDialogA11y';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { anakApi, waliApi } from '../../../core/endpoints';
import { waliNav } from '../../../core/navigation';
import {
  formatTanggalJam,
  labelStatusConsent,
  statusConsentKeBadge,
} from '../../../core/format';
import type { DataConsent, ItemAntrean, LingkupConsent, RincianConsent } from '../../../core/types';

const HAK_WALI = [
  'Melihat data pertumbuhan anak: berat, tinggi, grafik, riwayat kunjungan, dan saran gizi.',
  'Meminta perbaikan data yang keliru melalui Kader Posyandu.',
  'Menarik consent kapan saja — data anak ditangguhkan sampai Anda menyetujui kembali.',
  'Mengajukan penghapusan data anak dan seluruh riwayatnya; Kader akan memprosesnya.',
];

// SD-02 / UC-03 — Wali melihat rincian consent per lingkup, memberi/mencabut consent,
// memperbarui pilihan lingkup, mengajukan hapus data, atau membatalkannya.
export function WaliConsentPage() {
  const { user } = useAuth();
  const [search, setSearch] = useSearchParams();
  const idAnakParam = search.get('anak');

  const [anakList, setAnakList] = useState<ItemAntrean[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [consent, setConsent] = useState<DataConsent | null>(null);
  const [riwayat, setRiwayat] = useState<DataConsent[]>([]);
  const [katalog, setKatalog] = useState<LingkupConsent[]>([]);
  const [rincian, setRincian] = useState<RincianConsent[]>([]);
  const [dipilih, setDipilih] = useState<string[]>([]);
  const [loadingConsent, setLoadingConsent] = useState(false);
  const [proses, setProses] = useState('');
  const [toast, setToast] = useState('');
  const [dialogCabut, setDialogCabut] = useState(false);
  const [dialogHapus, setDialogHapus] = useState(false);
  const [alasanHapus, setAlasanHapus] = useState('');
  const [galat, setGalat] = useState('');
  const refHapus = useDialogA11y(dialogHapus, () => {
    if (proses !== 'ajukan_hapus') setDialogHapus(false);
  });

  const idAnak = idAnakParam ?? anakList[0]?.id ?? '';

  const muatDaftar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await anakApi.daftar();
      setAnakList(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data anak.');
    } finally {
      setLoading(false);
    }
  }, []);

  const muatConsent = useCallback(async (id: string) => {
    if (!id) return;
    setLoadingConsent(true);
    setGalat('');
    try {
      const res = await anakApi.consent(id);
      setConsent(res.consent);
      setRiwayat(res.riwayat);
      setKatalog(res.katalog);
      setRincian(res.rincian);
      const semua = res.katalog.map((k) => k.kode);
      const tersimpan = res.consent?.lingkup?.filter((kode) => semua.includes(kode)) ?? [];
      setDipilih(res.consent?.status === 'aktif' && tersimpan.length > 0 ? tersimpan : semua);
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Gagal memuat data consent.');
    } finally {
      setLoadingConsent(false);
    }
  }, []);

  useEffect(() => {
    void muatDaftar();
  }, [muatDaftar]);

  useEffect(() => {
    void muatConsent(idAnak);
  }, [idAnak, muatConsent]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const anak = anakList.find((a) => a.id === idAnak) ?? null;

  async function aksi(
    nama: 'setuju' | 'cabut' | 'ajukan_hapus' | 'batalkan_hapus',
    alasan?: string,
    lingkup?: string[],
  ) {
    if (!idAnak) return;
    setProses(nama);
    setGalat('');
    try {
      await waliApi.aksiConsent(idAnak, nama, alasan, lingkup);
      const pesan =
        nama === 'setuju'
          ? 'Pilihan consent disimpan. Data pertumbuhan anak dapat diakses sesuai lingkup yang disetujui.'
          : nama === 'cabut'
            ? 'Consent dicabut. Data anak ditangguhkan.'
            : nama === 'ajukan_hapus'
              ? 'Permintaan hapus data dikirim ke Kader.'
              : 'Permintaan hapus data dibatalkan.';
      setToast(pesan);
      setDialogCabut(false);
      setDialogHapus(false);
      setAlasanHapus('');
      await Promise.all([muatDaftar(), muatConsent(idAnak)]);
    } catch (err) {
      setGalat(err instanceof ApiError ? err.message : 'Gagal memperbarui consent.');
      setDialogCabut(false);
      setDialogHapus(false);
    } finally {
      setProses('');
    }
  }

  function kirimSetuju(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void aksi(consent?.status === 'dicabut' ? 'setuju' : 'setuju', undefined, dipilih);
  }

  function toggleLingkup(kode: string, wajib: boolean) {
    if (wajib) return;
    setDipilih((prev) => (prev.includes(kode) ? prev.filter((k) => k !== kode) : [...prev, kode]));
  }

  const jumlahSetuju = riwayat.filter((r) => r.status === 'aktif').length;
  const jumlahCabut = riwayat.filter((r) => r.status === 'dicabut').length;
  const status = consent?.status ?? 'menunggu';
  const statusAktif = status === 'aktif';
  const bisaPilih = status === 'menunggu' || status === 'dicabut' || statusAktif;
  const jumlahDisetujui = rincian.filter((r) => r.disetujui).length;
  const adaPerubahan =
    statusAktif && katalog.length > 0 && dipilih.slice().sort().join(',') !== (consent?.lingkup ?? []).slice().sort().join(',');
  const judulLingkup = (kode: string) => katalog.find((k) => k.kode === kode)?.judul ?? kode;

  return (
    <AppLayout
      title="Consent & hak data"
      roleLabel="Orang Tua/Wali"
      nav={waliNav}
      userName={user?.nama ?? 'Wali'}
      userMeta="Orang Tua/Wali"
      back="/wali"
    >
      <div className="stack column-narrow">
        <div>
          <p className="sub">
            Lihat rincian persetujuan apa saja yang Anda berikan atas pengolahan data anak di Posyandu.
          </p>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        {anakList.length > 1 ? (
          <div className="chips" role="group" aria-label="Pilih anak">
            {anakList.map((a) => (
              <button
                key={a.id}
                type="button"
                className="chip"
                aria-pressed={a.id === idAnak}
                onClick={() => setSearch({ anak: a.id })}
              >
                {a.nama}
              </button>
            ))}
          </div>
        ) : null}

        {loading && anakList.length === 0 ? (
          <Skeleton height={180} />
        ) : !anak ? (
          <div className="card">
            <p className="h3">Belum ada data anak</p>
            <p className="sub">Hubungi Kader Posyandu untuk mendaftarkan anak Anda.</p>
          </div>
        ) : (
          <>
            <section className="card stack">
              <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
                <span className="avatar" aria-hidden="true">{anak.inisial}</span>
                <div className="grow">
                  <h2 className="h3">{anak.nama}</h2>
                  <p className="sub">{anak.umur} · {anak.posyandu}</p>
                </div>
                <StatusBadge label={labelStatusConsent(status)} status={statusConsentKeBadge(status)} size="sm" />
              </div>

              {loadingConsent ? (
                <Skeleton height={60} />
              ) : (
                <>
                  {status === 'menunggu' ? (
                    <div className="callout callout--info">
                      <span className="callout__icon" aria-hidden="true">i</span>
                      <span>
                        Periksa rincian di bawah, lalu berikan persetujuan. Dua lingkup bertanda <strong>Wajib</strong>{' '}
                        diperlukan agar Kader dan Konsulen dapat memantau pertumbuhan anak; dua lainnya opsional.
                      </span>
                    </div>
                  ) : null}

                  {statusAktif ? (
                    <>
                      <div className="callout callout--ok">
                        <span className="callout__icon" aria-hidden="true">✓</span>
                        <span>
                          Anda menyetujui <strong>{jumlahDisetujui} dari {rincian.length} lingkup</strong>
                          {consent?.waktuDiberikan ? ` sejak ${formatTanggalJam(consent.waktuDiberikan)}` : ''}.
                          Kader dan Konsulen hanya dapat mengakses data sesuai lingkup yang disetujui.
                        </span>
                      </div>
                      <p className="sub">
                        {jumlahSetuju} persetujuan, {jumlahCabut} pencabutan.
                      </p>
                    </>
                  ) : null}

                  {status === 'dicabut' ? (
                    <div className="callout callout--warn">
                      <span className="callout__icon" aria-hidden="true">!</span>
                      <span>
                        Consent dicabut{consent?.waktuDicabut ? ` pada ${formatTanggalJam(consent.waktuDicabut)}` : ''}.
                        Data anak ditangguhkan dan tidak dapat diakses Kader maupun Konsulen sampai Anda menyetujui kembali.
                      </span>
                    </div>
                  ) : null}

                  {status === 'diajukan_hapus' ? (
                    <div className="callout callout--danger">
                      <span className="callout__icon" aria-hidden="true">!</span>
                      <span>
                        Permintaan hapus data sedang menunggu diproses Kader
                        {consent?.keterangan ? ` (alasan: "${consent.keterangan}")` : ''}.
                      </span>
                    </div>
                  ) : null}

                  {status === 'diajukan_hapus' ? (
                    <div>
                      <Button variant="secondary" onClick={() => void aksi('batalkan_hapus')} loading={proses === 'batalkan_hapus'}>
                        Batalkan permintaan hapus
                      </Button>
                    </div>
                  ) : null}
                </>
              )}

              {galat ? (
                <div className="callout callout--danger" role="alert">
                  <span className="callout__icon" aria-hidden="true">!</span>
                  <span>{galat}</span>
                </div>
              ) : null}
            </section>

            {/* Rincian lingkup consent */}
            {loadingConsent ? (
              <Skeleton height={220} />
            ) : (
              <section className="card stack">
                <div>
                  <h2 className="h2">Rincian consent</h2>
                  <p className="sub">
                    {bisaPilih
                      ? 'Centang lingkup yang Anda setujui. Lingkup bertanda Wajib selalu disertakan.'
                      : 'Berikut lingkup consent yang tercatat untuk anak ini.'}
                  </p>
                </div>
                <form className="stack" onSubmit={kirimSetuju} noValidate>
                  <div className="stack" style={{ gap: 10 }}>
                    {rincian.map((item) => {
                      const ada = dipilih.includes(item.kode);
                      const terkunci = item.wajib || !bisaPilih;
                      const approvedNow = statusAktif && item.disetujui;
                      return (
                        <article
                          key={item.kode}
                          className="card stack"
                          style={{
                            gap: 8,
                            borderColor: approvedNow ? 'var(--ok-line)' : undefined,
                          }}
                        >
                          <label className="row" style={{ alignItems: 'flex-start', gap: 10, cursor: terkunci ? 'default' : 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={ada}
                              disabled={terkunci || proses !== ''}
                              onChange={() => toggleLingkup(item.kode, item.wajib)}
                              aria-label={`Lingkup ${item.judul}`}
                              style={{ marginTop: 3, width: 18, height: 18, flex: 'none' }}
                            />
                            <div className="grow stack" style={{ gap: 6 }}>
                              <div className="row row--between" style={{ flexWrap: 'wrap', gap: 6 }}>
                                <span className="body-sm" style={{ fontWeight: 700 }}>{item.judul}</span>
                                <span className="row" style={{ gap: 6 }}>
                                  <StatusBadge
                                    label={item.wajib ? 'Wajib' : 'Opsional'}
                                    status={item.wajib ? 'info' : 'over'}
                                    size="sm"
                                  />
                                  {statusAktif ? (
                                    <StatusBadge
                                      label={item.disetujui ? 'Disetujui' : 'Belum disetujui'}
                                      status={item.disetujui ? 'ok' : 'warn'}
                                      size="sm"
                                    />
                                  ) : null}
                                </span>
                              </div>
                              <p className="body-sm">{item.deskripsi}</p>
                              <div className="stack" style={{ gap: 4 }}>
                                <p className="sub">
                                  <strong>Data yang digunakan:</strong> {item.dataPribadi.join(', ')}.
                                </p>
                                <p className="sub">
                                  <strong>Yang dapat mengakses:</strong> {item.penerima}.
                                </p>
                                <p className="sub">
                                  <strong>Jika tidak disetujui:</strong> {item.tanpaConsent}
                                </p>
                              </div>
                              {approvedNow && item.waktuDiberikan ? (
                                <p className="sub" style={{ color: 'var(--ok-fg)' }}>
                                  ✓ Disetujui {formatTanggalJam(item.waktuDiberikan)}
                                </p>
                              ) : null}
                              {!item.wajib && status === 'dicabut' && item.waktuDicabut ? (
                                <p className="sub">Dicabut {formatTanggalJam(item.waktuDicabut)}</p>
                              ) : null}
                            </div>
                          </label>
                        </article>
                      );
                    })}
                  </div>

                  {bisaPilih ? (
                    <div className="row row--between" style={{ flexWrap: 'wrap', gap: 8 }}>
                      {status === 'aktif' ? (
                        <>
                          <Button
                            type="submit"
                            loading={proses === 'setuju'}
                            loadingLabel="Menyimpan…"
                            disabled={!adaPerubahan}
                          >
                            <ShieldCheck size={16} aria-hidden="true" /> Simpan pilihan consent
                          </Button>
                          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                            <Button type="button" variant="secondary" onClick={() => setDialogCabut(true)}>
                              Cabut consent
                            </Button>
                            <Button type="button" variant="danger" onClick={() => setDialogHapus(true)}>
                              Ajukan hapus data
                            </Button>
                          </div>
                        </>
                      ) : (
                        <Button type="submit" loading={proses === 'setuju'} loadingLabel="Menyimpan…">
                          <ShieldCheck size={16} aria-hidden="true" />
                          {status === 'dicabut' ? 'Setujui kembali' : 'Setujui'}
                        </Button>
                      )}
                    </div>
                  ) : null}
                  {statusAktif && !adaPerubahan ? (
                    <p className="sub">
                      Ubah centang lingkup opsional lalu tekan <strong>Simpan pilihan consent</strong> untuk memperbarui.
                    </p>
                  ) : null}
                </form>
                {status === 'dicabut' ? (
                  <div>
                    <Button variant="danger" onClick={() => setDialogHapus(true)}>
                      Ajukan hapus data
                    </Button>
                  </div>
                ) : null}
              </section>
            )}

            <section className="card stack">
              <h2 className="h3">Hak Anda atas data anak</h2>
              <ul className="list-clean">
                {HAK_WALI.map((t) => (
                  <li key={t} className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
                    <CheckCircle2 size={16} aria-hidden="true" color="var(--ok-fg)" style={{ flex: 'none', marginTop: 2 }} />
                    <span className="body-sm">{t}</span>
                  </li>
                ))}
              </ul>
              <p className="sub">
                Persetujuan ini mengikuti prinsip pelindungan data pribadi: data hanya dipakai untuk layanan
                Posyandu sesuai lingkup yang Anda setujui, dan dapat ditarik atau dihapus kapan saja.
              </p>
            </section>

            <section className="card stack">
              <h2 className="h3">Riwayat consent</h2>
              {riwayat.length === 0 ? (
                <p className="sub">Belum ada riwayat.</p>
              ) : (
                <ul className="list-clean">
                  {riwayat.map((r) => {
                    const kode = r.lingkup ?? [];
                    return (
                      <li key={r.id} className="stack" style={{ gap: 4, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                        <div className="row row--between" style={{ gap: 8, flexWrap: 'wrap' }}>
                          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                            <StatusBadge label={labelStatusConsent(r.status)} status={statusConsentKeBadge(r.status)} size="sm" />
                            <span className="body-sm" style={{ fontWeight: 600 }}>{formatTanggalJam(r.dibuatPada)}</span>
                          </div>
                          <span className="sub">oleh {r.oleh ?? '-'}</span>
                        </div>
                        <p className="sub">
                          {kode.length > 0
                            ? `Lingkup: ${kode.map(judulLingkup).join(', ')}`
                            : 'Lingkup: belum ada lingkup yang disetujui'}
                        </p>
                        {r.keterangan ? <p className="sub">Catatan: {r.keterangan}</p> : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <p className="sub" style={{ textAlign: 'center' }}>
              <Link className="link backlink" to={`/wali?anak=${idAnak}`}>
                <FileText size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Kembali ke beranda anak
              </Link>
            </p>
          </>
        )}
      </div>

      <ConfirmDialog
        open={dialogCabut}
        title="Cabut consent?"
        description="Data anak akan ditangguhkan. Kader dan Konsulen tidak dapat mengakses data sampai Anda menyetujui kembali."
        confirmLabel="Ya, cabut consent"
        tone="danger"
        loading={proses === 'cabut'}
        onConfirm={() => void aksi('cabut')}
        onCancel={() => setDialogCabut(false)}
      />

      {dialogHapus ? (
        <>
          <div className="scrim" onClick={() => !proses && setDialogHapus(false)} />
          <div className="dialog" ref={refHapus} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Ajukan hapus data">
            <h2 className="h2">Ajukan hapus data?</h2>
            <p className="sub" style={{ marginTop: 8 }}>
              Kader akan memproses penghapusan permanen data anak dan seluruh riwayatnya. Permintaan dapat
              dibatalkan sebelum diproses.
            </p>
            <div className="field" style={{ marginTop: 12 }}>
              <label className="field__label" htmlFor="alasan-hapus">Alasan permintaan (opsional)</label>
              <div className="field__control">
                <textarea
                  id="alasan-hapus"
                  rows={3}
                  value={alasanHapus}
                  onChange={(e) => setAlasanHapus(e.target.value)}
                  placeholder="Contoh: anak pindah domisili"
                />
              </div>
            </div>
            <div className="row" style={{ marginTop: 16, justifyContent: 'flex-end', gap: 8 }}>
              <Button variant="secondary" onClick={() => setDialogHapus(false)} disabled={proses === 'ajukan_hapus'}>
                Batal
              </Button>
              <Button variant="danger" onClick={() => void aksi('ajukan_hapus', alasanHapus.trim() || undefined)} loading={proses === 'ajukan_hapus'}>
                Kirim permintaan hapus data
              </Button>
            </div>
          </div>
        </>
      ) : null}
      {toast ? <Toast message={toast} onDone={() => setToast('')} /> : null}
    </AppLayout>
  );
}
