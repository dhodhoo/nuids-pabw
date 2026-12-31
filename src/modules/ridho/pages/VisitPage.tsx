import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { History } from 'lucide-react';
import { AppLayout, Button, Field, StatusBadge, Stepper } from '../../../components';
import { useDialogA11y } from '../../../components/useDialogA11y';
import { useAuth } from '../../../core/auth';
import { kaderNav } from '../../../core/navigation';
import type { AnakDetail, NilaiJanggal } from '../../../core/types';
import { ridhoApi } from '../api';
import type { DataAnakDetail } from '../api';
import {
  alertKeStatus,
  formatKg,
  formatCm,
  formatTanggalPanjang,
  hariIniIso,
  labelCaraUkur,
  labelKondisi,
} from '../../../core/format';
import styles from '../ridho.module.css';

interface DraftKunjungan {
  tanggalUkur: string;
  beratKg: string;
  tinggiCm: string;
  caraUkur: 'telentang' | 'berdiri';
  kondisi: 'sehat' | 'batuk-pilek' | 'demam';
  catatan: string;
  alergi: string;
  preferensi: string;
  anggaranHarian: string;
}

const DRAFT_KEY = 'nuids_draft_kunjungan';

// Menerima angka dengan pemisah desimal titik atau koma (mis. 8,5).
function keAngka(teks: string): number {
  return Number(teks.trim().replace(',', '.'));
}

function draftAwal(anak?: AnakDetail): DraftKunjungan {
  return {
    tanggalUkur: hariIniIso(),
    beratKg: '',
    tinggiCm: '',
    caraUkur: 'telentang',
    kondisi: 'sehat',
    catatan: '',
    alergi: anak?.alergi ?? '',
    preferensi: anak?.preferensi ?? '',
    anggaranHarian: anak?.anggaranHarian ? String(anak.anggaranHarian) : '',
  };
}

function bacaDraft(idAnak: string): DraftKunjungan | null {
  try {
    const raw = sessionStorage.getItem(`${DRAFT_KEY}_${idAnak}`);
    return raw ? (JSON.parse(raw) as DraftKunjungan) : null;
  } catch {
    return null;
  }
}

function simpanDraft(idAnak: string, draft: DraftKunjungan) {
  sessionStorage.setItem(`${DRAFT_KEY}_${idAnak}`, JSON.stringify(draft));
}

function hapusDraft(idAnak: string) {
  sessionStorage.removeItem(`${DRAFT_KEY}_${idAnak}`);
}

// SD-03 A2–A4 — Catat kunjungan 3 langkah:
// 1) ukur antropometri, 2) kondisi & catatan, 3) tinjau + simpan.
// State langkah disimpan di sessionStorage agar tetap ada saat pindah halaman.
export function VisitPage({ step }: { step: 1 | 2 | 3 }) {
  const { childId = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<DataAnakDetail | null>(null);
  const [draft, setDraft] = useState<DraftKunjungan>(() => draftAwal());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [galatForm, setGalatForm] = useState<Record<string, string>>({});
  const [menyimpan, setMenyimpan] = useState(false);
  const [nilaiJanggal, setNilaiJanggal] = useState<NilaiJanggal[]>([]);
  const [dialogKonfirmasi, setDialogKonfirmasi] = useState(false);
  const refKonfirmasi = useDialogA11y(dialogKonfirmasi, () => {
    if (!menyimpan) setDialogKonfirmasi(false);
  });

  useEffect(() => {
    let aktif = true;
    setLoading(true);
    setError('');
    ridhoApi
      .detailAnak(childId)
      .then((res) => {
        if (!aktif) return;
        setDetail(res);
        setDraft(() => {
          const tersimpan = bacaDraft(childId);
          if (tersimpan) return tersimpan;
          return draftAwal(res.anak);
        });
      })
      .catch((err) => {
        if (aktif) setError(err instanceof Error ? err.message : 'Gagal memuat data anak.');
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
    };
  }, [childId]);

  // Jika membuka langkah 2/3 tanpa draft (mis. refresh), mulai ulang dari langkah 1.
  useEffect(() => {
    if (!loading && detail && step > 1 && !bacaDraft(childId)) {
      navigate(`/kader/kunjungan/${childId}`, { replace: true });
    }
  }, [loading, detail, step, childId, navigate]);

  const ubah = useCallback(
    (patch: Partial<DraftKunjungan>) => {
      setDraft((prev) => {
        const next = { ...prev, ...patch };
        simpanDraft(childId, next);
        return next;
      });
    },
    [childId],
  );

  function validasiLangkah1(): boolean {
    const galat: Record<string, string> = {};
    const berat = keAngka(draft.beratKg);
    const tinggi = keAngka(draft.tinggiCm);
    if (!draft.tanggalUkur) galat.tanggalUkur = 'Tanggal ukur wajib diisi.';
    if (!draft.beratKg.trim() || Number.isNaN(berat) || berat < 0.5 || berat > 40) {
      galat.beratKg = 'Masukkan berat 0,5–40 kg.';
    }
    if (!draft.tinggiCm.trim() || Number.isNaN(tinggi) || tinggi < 20 || tinggi > 150) {
      galat.tinggiCm = 'Masukkan tinggi 20–150 cm.';
    }
    setGalatForm(galat);
    return Object.keys(galat).length === 0;
  }

  function lanjut() {
    if (step === 1) {
      if (!validasiLangkah1()) return;
      navigate(`/kader/kunjungan/${childId}/kondisi`);
    } else if (step === 2) {
      navigate(`/kader/kunjungan/${childId}/tinjau`);
    }
  }

  function kembali() {
    if (step === 1) navigate('/kader/antrean');
    else if (step === 2) navigate(`/kader/kunjungan/${childId}`);
    else navigate(`/kader/kunjungan/${childId}/kondisi`);
  }

  async function simpan(konfirmasiJanggal = false) {
    setMenyimpan(true);
    setError('');
    try {
      const res = await ridhoApi.simpanKunjungan({
        idAnak: childId,
        tanggalUkur: draft.tanggalUkur,
        beratKg: keAngka(draft.beratKg),
        tinggiCm: keAngka(draft.tinggiCm),
        caraUkur: draft.caraUkur,
        kondisi: draft.kondisi,
        catatan: draft.catatan.trim() || undefined,
        konfirmasiJanggal: konfirmasiJanggal || undefined,
        alergi: draft.alergi.trim() || undefined,
        preferensi: draft.preferensi.trim() || undefined,
        anggaranHarian: draft.anggaranHarian ? Number(draft.anggaranHarian) : undefined,
      });

      if (res.butuhKonfirmasi && !konfirmasiJanggal) {
        setNilaiJanggal(res.nilaiJanggal);
        setDialogKonfirmasi(true);
        return;
      }

      hapusDraft(childId);
      navigate(`/kader/hasil/${childId}?kunjungan=${res.kunjungan.id}`, {
        state: { baruDisimpan: true, perluEskalasi: res.perluEskalasi },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan kunjungan.');
      setDialogKonfirmasi(false);
    } finally {
      setMenyimpan(false);
    }
  }

  const anak = detail?.anak;

  if (loading) {
    return (
      <AppLayout
        title="Catat kunjungan"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back="/kader/antrean"
      >
        <div className="stack column-narrow">
          <div className="skeleton" style={{ height: 48 }} />
          <div className="skeleton" style={{ height: 260 }} />
        </div>
      </AppLayout>
    );
  }

  if (error && !anak) {
    return (
      <AppLayout
        title="Catat kunjungan"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back="/kader/antrean"
      >
        <div className="alertbanner" role="alert">
          <strong>Gagal memuat data anak</strong>
          <span>{error}</span>
          <div>
            <Button size="sm" variant="secondary" onClick={() => navigate('/kader/antrean')}>
              Kembali ke antrean
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!anak) return null;

  const riwayatTerakhir = detail?.kunjunganTerakhir;

  return (
    <AppLayout
      title={`Catat kunjungan · ${anak.nama}`}
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      back={step === 1 ? '/kader/antrean' : `/kader/kunjungan/${childId}${step === 3 ? '/kondisi' : ''}`}
      action={
        step < 3 ? (
          <>
            <Button variant="secondary" onClick={kembali}>
              Kembali
            </Button>
            <Button onClick={lanjut}>Lanjut</Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={kembali} disabled={menyimpan}>
              Kembali
            </Button>
            <Button onClick={() => simpan()} loading={menyimpan} loadingLabel="Menghitung z-score…">
              Simpan kunjungan
            </Button>
          </>
        )
      }
    >
      <div className="stack column-narrow">
        <Stepper steps={['Pengukuran', 'Kondisi & catatan', 'Tinjau & simpan']} current={step} />

        <div className="card">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <span className="avatar" aria-hidden="true">
              {anak.inisial}
            </span>
            <div className="grow">
              <p className="h3">{anak.nama}</p>
              <p className="sub">
                {anak.umur} · Ibu {anak.namaIbu ?? '-'} · {anak.posyandu}
              </p>
            </div>
            {riwayatTerakhir ? (
              <StatusBadge
                label={riwayatTerakhir.alertLabel}
                status={alertKeStatus(riwayatTerakhir.alert)}
                size="sm"
              />
            ) : (
              <StatusBadge label="Belum diukur" status="info" size="sm" />
            )}
          </div>
        </div>

        {error ? (
          <div className="alertbanner" role="alert">
            <span>{error}</span>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="card stack">
            <h2 className="h2">Masukkan hasil pengukuran</h2>
            {riwayatTerakhir ? (
              <div className="ref-box">
                <History size={16} aria-hidden="true" />
                <span className="ref-box__label">Pengukuran terakhir</span>
                <span className="ref-box__val">{formatKg(riwayatTerakhir.beratKg)}</span>
                <span className="ref-box__val">{formatCm(riwayatTerakhir.tinggiCm)}</span>
                <span className="sub">{formatTanggalPanjang(riwayatTerakhir.tanggalUkur)}</span>
              </div>
            ) : null}

            <Field label="Tanggal ukur" htmlFor="tanggalUkur" error={galatForm.tanggalUkur}>
              <input
                id="tanggalUkur"
                type="date"
                value={draft.tanggalUkur}
                max={hariIniIso()}
                onChange={(e) => ubah({ tanggalUkur: e.target.value })}
              />
            </Field>

            <Field
              label="Berat badan"
              htmlFor="beratKg"
              unit="kg"
              helper="Gunakan timbangan bayi/digital dengan ketelitian 0,1 kg."
              error={galatForm.beratKg}
            >
              <input
                id="beratKg"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0.5"
                max="40"
                value={draft.beratKg}
                onChange={(e) => ubah({ beratKg: e.target.value })}
                placeholder="Contoh: 8.5"
              />
            </Field>

            <Field
              label="Tinggi / panjang badan"
              htmlFor="tinggiCm"
              unit="cm"
              helper="Ukur panjang badan (telentang) untuk anak di bawah 2 tahun."
              error={galatForm.tinggiCm}
            >
              <input
                id="tinggiCm"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="20"
                max="150"
                value={draft.tinggiCm}
                onChange={(e) => ubah({ tinggiCm: e.target.value })}
                placeholder="Contoh: 72"
              />
            </Field>

            <div className="field">
              <p className="field__label">Cara ukur tinggi</p>
              <div className="segment" role="group" aria-label="Cara ukur">
                {(['telentang', 'berdiri'] as const).map((cara) => (
                  <button
                    key={cara}
                    type="button"
                    className="segment__item"
                    aria-pressed={draft.caraUkur === cara}
                    onClick={() => ubah({ caraUkur: cara })}
                  >
                    {cara === 'telentang' ? 'Telentang' : 'Berdiri'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="card stack">
            <h2 className="h2">Kondisi & catatan</h2>

            <div className="field">
              <p className="field__label">Kondisi anak saat ini</p>
              <div className="segment" role="group" aria-label="Kondisi anak">
                {(
                  [
                    ['sehat', 'Sehat'],
                    ['batuk-pilek', 'Batuk / pilek'],
                    ['demam', 'Demam'],
                  ] as const
                ).map(([nilai, label]) => (
                  <button
                    key={nilai}
                    type="button"
                    className="segment__item"
                    aria-pressed={draft.kondisi === nilai}
                    onClick={() => ubah({ kondisi: nilai })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <Field
              label="Catatan kunjungan"
              htmlFor="catatan"
              helper="Opsional. Misalnya nafsu makan, keluhan, atau hasil konseling."
            >
              <textarea
                id="catatan"
                rows={3}
                value={draft.catatan}
                onChange={(e) => ubah({ catatan: e.target.value })}
                placeholder="Tulis catatan singkat"
              />
            </Field>

            <h2 className="h2">Profil anak</h2>
            <p className="sub">Perbarui bila ada perubahan. Data ini membantu rekomendasi menu.</p>

            <Field label="Alergi makanan" htmlFor="alergi">
              <input
                id="alergi"
                type="text"
                value={draft.alergi}
                onChange={(e) => ubah({ alergi: e.target.value })}
                placeholder="Contoh: telur, kacang (atau '-' bila tidak ada)"
              />
            </Field>

            <Field label="Preferensi makanan" htmlFor="preferensi">
              <input
                id="preferensi"
                type="text"
                value={draft.preferensi}
                onChange={(e) => ubah({ preferensi: e.target.value })}
                placeholder="Contoh: suka bubur, tidak suka sayur"
              />
            </Field>

            <Field label="Anggaran makan harian" htmlFor="anggaranHarian" unit="Rp">
              <input
                id="anggaranHarian"
                type="number"
                inputMode="numeric"
                min="0"
                step="500"
                value={draft.anggaranHarian}
                onChange={(e) => ubah({ anggaranHarian: e.target.value })}
                placeholder="Contoh: 15000"
              />
            </Field>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="card stack">
            <h2 className="h2">Tinjau data kunjungan</h2>
            <div className={styles.infoGrid}>
              <div>
                <p className="sub">Tanggal ukur</p>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  {formatTanggalPanjang(draft.tanggalUkur)}
                </p>
              </div>
              <div>
                <p className="sub">Cara ukur</p>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  {labelCaraUkur(draft.caraUkur)}
                </p>
              </div>
              <div>
                <p className="sub">Berat badan</p>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  {draft.beratKg ? formatKg(Number(draft.beratKg)) : '-'}
                </p>
              </div>
              <div>
                <p className="sub">Tinggi badan</p>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  {draft.tinggiCm ? formatCm(Number(draft.tinggiCm)) : '-'}
                </p>
              </div>
              <div>
                <p className="sub">Kondisi</p>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  {labelKondisi(draft.kondisi)}
                </p>
              </div>
              <div>
                <p className="sub">Catatan</p>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  {draft.catatan.trim() || '-'}
                </p>
              </div>
            </div>

            {riwayatTerakhir ? (
              <div className="ref-box">
                <History size={16} aria-hidden="true" />
                <span className="ref-box__label">Kunjungan sebelumnya</span>
                <span className="ref-box__val">{formatKg(riwayatTerakhir.beratKg)}</span>
                <span className="ref-box__val">{formatCm(riwayatTerakhir.tinggiCm)}</span>
                <span className="sub">{formatTanggalPanjang(riwayatTerakhir.tanggalUkur)}</span>
              </div>
            ) : null}

            <div className="callout callout--info">
              <span className="callout__icon" aria-hidden="true">
                i
              </span>
              <span>
                Setelah disimpan, sistem menghitung z-score BB/U, TB/U, dan BB/TB serta
                menentukan status Growth Alert.
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {dialogKonfirmasi ? (
        <>
          <div className="scrim" onClick={() => setDialogKonfirmasi(false)} />
          <div className="dialog stack" ref={refKonfirmasi} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="judul-konfirmasi">
            <h2 className="h2" id="judul-konfirmasi">
              Nilai ukur perlu dikonfirmasi
            </h2>
            <p className="body-sm">
              Perubahan hasil ukur cukup besar dibanding kunjungan sebelumnya. Periksa kembali
              alat ukur dan angka yang dimasukkan.
            </p>
            <ul className="stack" style={{ gap: 6, paddingLeft: 18 }}>
              {nilaiJanggal.map((n) => (
                <li key={n.kode} className="body-sm">
                  {n.pesan}
                </li>
              ))}
            </ul>
            <div className={styles.cardActions}>
              <Button
                variant="secondary"
                onClick={() => {
                  setDialogKonfirmasi(false);
                  navigate(`/kader/kunjungan/${childId}`);
                }}
                disabled={menyimpan}
              >
                Perbaiki angka
              </Button>
              <Button
                variant="danger"
                onClick={() => simpan(true)}
                loading={menyimpan}
                loadingLabel="Menyimpan…"
              >
                Tetap simpan
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </AppLayout>
  );
}
