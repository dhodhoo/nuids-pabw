import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppLayout, Button, StatusBadge } from '../../../components';
import { ApiError } from '../../../core/api';
import { useAuth } from '../../../core/auth';
import { kaderNav } from '../../../core/navigation';
import { ridhoApi } from '../api';
import type { DataAnakDetail } from '../api';
import {
  formatCm,
  formatKg,
  formatTanggalJam,
  formatTanggalPanjang,
  labelCaraUkur,
  labelKondisi,
  statusKasusKeBadge,
} from '../../../core/format';
import styles from '../ridho.module.css';

const MIN_CATATAN = 10;
const MAKS_CATATAN = 300;

// SD-06 A1 — Form ajukan eskalasi ke Konsulen untuk anak berstatus Perlu Konsultasi.
export function EscalationFormPage() {
  const { childId = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<DataAnakDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [catatan, setCatatan] = useState('');
  const [galatCatatan, setGalatCatatan] = useState('');
  const [mengirim, setMengirim] = useState(false);

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await ridhoApi.detailAnak(childId);
      setDetail(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data anak.');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function kirim() {
    const teks = catatan.trim();
    if (teks.length < MIN_CATATAN) {
      setGalatCatatan(`Catatan klinis minimal ${MIN_CATATAN} karakter.`);
      return;
    }
    if (teks.length > MAKS_CATATAN) {
      setGalatCatatan(`Catatan klinis maksimal ${MAKS_CATATAN} karakter.`);
      return;
    }
    setGalatCatatan('');
    setMengirim(true);
    setError('');
    try {
      const res = await ridhoApi.ajukanEskalasi(childId, teks);
      navigate(`/kader/eskalasi/status/${res.kasus.id}?baru=1`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Sudah pernah diajukan (mis. dari tab lain) → tampilkan status kasusnya.
        const eskalasi = err.body.eskalasi as { id?: string } | undefined;
        if (eskalasi?.id) {
          navigate(`/kader/eskalasi/status/${eskalasi.id}`, { replace: true });
          return;
        }
        await muat();
      } else {
        setError(err instanceof Error ? err.message : 'Gagal mengajukan eskalasi.');
      }
    } finally {
      setMengirim(false);
    }
  }

  const anak = detail?.anak;
  const terakhir = detail?.kunjunganTerakhir ?? null;

  if (loading) {
    return (
      <AppLayout
        title="Ajukan eskalasi"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back="/kader/antrean"
      >
        <div className="stack column-narrow">
          <div className="skeleton" style={{ height: 96 }} />
          <div className="skeleton" style={{ height: 280 }} />
        </div>
      </AppLayout>
    );
  }

  if (error && !anak) {
    return (
      <AppLayout
        title="Ajukan eskalasi"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back="/kader/antrean"
      >
        <div className="alertbanner" role="alert">
          <strong>Gagal memuat data</strong>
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

  if (!anak || !detail) return null;

  // SD-06 langkah 1: cekDuplikasi() → tampilkan status pengajuan bila sudah ada.
  if (detail.eskalasi) {
    const eskalasi = detail.eskalasi;
    return (
      <AppLayout
        title="Ajukan eskalasi"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back={`/kader/hasil/${anak.id}`}
      >
        <div className="stack column-narrow">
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
              <StatusBadge
                label={eskalasi.statusLabel}
                status={statusKasusKeBadge(eskalasi.status)}
                size="sm"
              />
            </div>
          </div>

          <div className="callout callout--info">
            <span className="callout__icon" aria-hidden="true">
              i
            </span>
            <span>
              <strong>Pengajuan sudah dikirim.</strong> Kasus <strong>{eskalasi.kode}</strong>{' '}
              diajukan {formatTanggalJam(eskalasi.diajukanPada)} dan saat ini berstatus{' '}
              <strong>{eskalasi.statusLabel}</strong>. Pengajuan baru tidak dapat dikirim selama
              kasus masih aktif.
            </span>
          </div>

          <div className="card stack">
            <h2 className="h2">Status pengajuan</h2>
            <p className="body-sm">
              Kode kasus: <strong>{eskalasi.kode}</strong>
            </p>
            <p className="body-sm">Diajukan: {formatTanggalJam(eskalasi.diajukanPada)}</p>
            {eskalasi.diterimaPada ? (
              <p className="body-sm">Diterima Konsulen: {formatTanggalJam(eskalasi.diterimaPada)}</p>
            ) : null}
            <div className={styles.cardActions}>
              <Button onClick={() => navigate(`/kader/eskalasi/status/${eskalasi.id}`)}>
                Lihat status eskalasi
              </Button>
              <Button variant="secondary" onClick={() => navigate(`/kader/hasil/${anak.id}`)}>
                Kembali ke hasil
              </Button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Hanya kunjungan dengan Growth Alert Perlu Konsultasi yang bisa dieskalasi.
  if (!terakhir || terakhir.alert !== 'konsultasi') {
    return (
      <AppLayout
        title="Ajukan eskalasi"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back={`/kader/hasil/${anak.id}`}
      >
        <div className="stack column-narrow">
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
            </div>
          </div>
          <div className="callout callout--info">
            <span className="callout__icon" aria-hidden="true">
              i
            </span>
            <span>
              Eskalasi hanya dapat diajukan untuk kunjungan dengan Growth Alert{' '}
              <strong>Perlu Konsultasi</strong>. Hasil terakhir anak ini:{' '}
              <strong>{terakhir?.alertLabel ?? 'belum ada pengukuran'}</strong>.
            </span>
          </div>
          <Button variant="secondary" onClick={() => navigate(`/kader/hasil/${anak.id}`)}>
            Kembali ke hasil
          </Button>
        </div>
      </AppLayout>
    );
  }

  const sisa = MAKS_CATATAN - catatan.length;

  return (
    <AppLayout
      title="Ajukan eskalasi"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={anak.posyandu}
      back={`/kader/hasil/${anak.id}`}
      action={
        <>
          <Button variant="secondary" onClick={() => navigate(`/kader/hasil/${anak.id}`)} disabled={mengirim}>
            Batal
          </Button>
          <Button onClick={kirim} loading={mengirim} loadingLabel="Mengirim…">
            Kirim ke Konsulen
          </Button>
        </>
      }
    >
      <div className="stack column-narrow">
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
              <p className="sub">{anak.posyandu}</p>
            </div>
          </div>
        </div>

        <div className="alertbanner" role="alert">
          <div className="row row--between" style={{ alignItems: 'flex-start' }}>
            <strong>{terakhir.alertLabel}</strong>
            <span className="sub" style={{ color: 'inherit' }}>
              {formatTanggalPanjang(terakhir.tanggalUkur)}
            </span>
          </div>
          <span>{terakhir.kalimat}</span>
          <span className="body-sm" style={{ fontWeight: 600 }}>
            Tindak lanjut: {terakhir.langkahBerikutnya}
          </span>
        </div>

        {error ? (
          <div className="alertbanner" role="alert">
            <span>{error}</span>
          </div>
        ) : null}

        <div className="card stack">
          <h2 className="h2">Catatan klinis untuk Konsulen</h2>
          <p className="sub">
            Jelaskan kondisi anak, keluhan, dan hal yang sudah dilakukan Kader.
          </p>
          <div className="field">
            <label className="field__label" htmlFor="catatanKlinis">
              Catatan klinis (wajib)
            </label>
            <div className={'field__control' + (galatCatatan ? ' field__control--error' : '')}>
              <textarea
                id="catatanKlinis"
                rows={5}
                value={catatan}
                onChange={(e) => {
                  setCatatan(e.target.value);
                  if (galatCatatan) setGalatCatatan('');
                }}
                placeholder="Contoh: Anak sering menolak makan, BB turun dibanding kunjungan sebelumnya, sudah diberikan konseling menu."
                maxLength={MAKS_CATATAN}
              />
            </div>
            {galatCatatan ? (
              <p className="field__error" role="alert">
                {galatCatatan}
              </p>
            ) : (
              <p className="field__helper">
                Minimal {MIN_CATATAN} karakter. Sisa {sisa} karakter.
              </p>
            )}
          </div>
        </div>

        <div className="card stack">
          <h2 className="h2">Hasil ukur terakhir</h2>
          <p className="body-sm">
            {formatTanggalPanjang(terakhir.tanggalUkur)} · {formatKg(terakhir.beratKg)} ·{' '}
            {formatCm(terakhir.tinggiCm)} · {labelCaraUkur(terakhir.caraUkur)} ·{' '}
            {labelKondisi(terakhir.kondisi)}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {terakhir.indeks.map((indeks) => (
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
          </div>
        </div>

        <div className="card stack">
          <h2 className="h2">Riwayat kunjungan</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>BB</th>
                  <th>TB</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[...detail.kunjungan].reverse().map((r) => (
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
        </div>
      </div>
    </AppLayout>
  );
}
