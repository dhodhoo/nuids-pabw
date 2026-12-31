import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppLayout, Button, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { kaderNav } from '../../../core/navigation';
import type { DetailKasus } from '../../../core/types';
import { ridhoApi } from '../api';
import {
  formatCm,
  formatKg,
  formatTanggalJam,
  formatTanggalPanjang,
  statusKasusKeBadge,
} from '../../../core/format';
import styles from '../ridho.module.css';

// SD-06 A2/A3 & UC-11 — Halaman status eskalasi untuk Kader.
// Kader dapat memantau status kasus dan menjawab permintaan data dari Konsulen.
export function EscalationStatusPage() {
  const { kasusId = '' } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const baru = search.get('baru') === '1';

  const [data, setData] = useState<DetailKasus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [jawaban, setJawaban] = useState('');
  const [galatJawaban, setGalatJawaban] = useState('');
  const [mengirim, setMengirim] = useState(false);
  const [toast, setToast] = useState('');

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await ridhoApi.detailKasus(kasusId);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat status eskalasi.');
    } finally {
      setLoading(false);
    }
  }, [kasusId]);

  useEffect(() => {
    void muat();
  }, [muat]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  async function kirimJawaban() {
    const teks = jawaban.trim();
    if (teks.length < 5) {
      setGalatJawaban('Jawaban minimal 5 karakter.');
      return;
    }
    setGalatJawaban('');
    setMengirim(true);
    setError('');
    try {
      await ridhoApi.jawabPermintaanData(kasusId, teks);
      setJawaban('');
      setToast('Data tambahan terkirim. Status kasus kembali Dalam Telaah.');
      await muat();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim data tambahan.');
    } finally {
      setMengirim(false);
    }
  }

  if (loading && !data) {
    return (
      <AppLayout
        title="Status eskalasi"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back="/kader/antrean"
      >
        <div className="stack column-narrow">
          <div className="skeleton" style={{ height: 96 }} />
          <div className="skeleton" style={{ height: 240 }} />
        </div>
      </AppLayout>
    );
  }

  if (error && !data) {
    return (
      <AppLayout
        title="Status eskalasi"
        roleLabel="Kader Posyandu"
        nav={kaderNav}
        userName={user?.nama ?? 'Kader'}
        back="/kader/antrean"
      >
        <div className="alertbanner" role="alert">
          <strong>Gagal memuat status eskalasi</strong>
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

  if (!data) return null;

  const { kasus, anak, kunjungan, riwayat } = data;
  const permintaanMenunggu = data.permintaanData.filter((p) => p.status !== 'dijawab');
  const permintaanDijawab = data.permintaanData.filter((p) => p.status === 'dijawab');

  return (
    <AppLayout
      title="Status eskalasi"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={anak.posyandu}
      back="/kader/antrean"
      action={
        <Button variant="secondary" onClick={() => navigate('/kader/antrean')}>
          Kembali ke antrean
        </Button>
      }
    >
      <div className="stack column-narrow">
        {baru ? (
          <div className="callout callout--info" role="status">
            <span className="callout__icon" aria-hidden="true">
              i
            </span>
            <span>
              <strong>Eskalasi berhasil dikirim.</strong> Konsulen Posyandu sudah menerima
              notifikasi dan akan menelaah kasus <strong>{kasus.kode}</strong>.
            </span>
          </div>
        ) : null}

        <div className="card stack">
          <div className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
            <div>
              <p className="sub">Kode kasus</p>
              <h2 className="h2">{kasus.kode}</h2>
            </div>
            <StatusBadge
              label={kasus.statusLabel}
              status={statusKasusKeBadge(kasus.status)}
            />
          </div>

          <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
            <span className="avatar" aria-hidden="true">
              {anak.inisial}
            </span>
            <div className="grow">
              <p className="h3">{anak.nama}</p>
              <p className="sub">
                {anak.umur} · Ibu {anak.namaIbu ?? '-'} · {anak.posyandu}
              </p>
              {anak.namaWali ? <p className="sub">Wali: {anak.namaWali}</p> : null}
            </div>
          </div>

          <div className={styles.cardActions}>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate(`/kader/hasil/${anak.id}${kunjungan ? `?kunjungan=${kunjungan.id}` : ''}`)}
            >
              Lihat hasil pertumbuhan
            </Button>
          </div>
        </div>

        <div className="card stack">
          <h2 className="h2">Perjalanan kasus</h2>
          <ol className="timeline" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li className="timeline__item">
              <span className="timeline__dot timeline__dot--on" aria-hidden="true" />
              <div>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  Diajukan oleh Kader
                </p>
                <p className="sub">
                  {formatTanggalJam(kasus.diajukanPada)} · {kasus.kader.nama ?? 'Kader'}
                </p>
              </div>
            </li>
            <li className="timeline__item">
              <span className="timeline__dot timeline__dot--on" aria-hidden="true" />
              <div>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  Notifikasi terkirim ke Konsulen
                </p>
                <p className="sub">
                  {formatTanggalJam(kasus.diajukanPada)} · Konsulen Posyandu
                </p>
              </div>
            </li>
            {kasus.diterimaPada ? (
              <li className="timeline__item">
                <span className="timeline__dot timeline__dot--on" aria-hidden="true" />
                <div>
                  <p className="body-sm" style={{ fontWeight: 600 }}>
                    Diterima Konsulen
                  </p>
                  <p className="sub">
                    {formatTanggalJam(kasus.diterimaPada)} · {kasus.konsulen?.nama ?? 'Konsulen'}
                    {kasus.konsulen?.nomorSip
                      ? ` · ${/^SIP\b/i.test(kasus.konsulen.nomorSip) ? kasus.konsulen.nomorSip : `SIP ${kasus.konsulen.nomorSip}`}`
                      : ''}
                  </p>
                </div>
              </li>
            ) : null}
            <li className="timeline__item">
              <span
                className={
                  'timeline__dot' +
                  (kasus.status === 'menunggu_data'
                    ? ' timeline__dot--warn'
                    : kasus.status === 'dalam_telaah'
                      ? ' timeline__dot--on'
                      : '')
                }
                aria-hidden="true"
              />
              <div>
                <p className="body-sm" style={{ fontWeight: 600 }}>
                  Status saat ini: {kasus.statusLabel}
                </p>
                <p className="sub">
                  {kasus.status === 'menunggu_telaah'
                    ? 'Kasus masuk antrean Konsulen Posyandu.'
                    : kasus.status === 'dalam_telaah'
                      ? 'Konsulen sedang menelaah kasus dan hasil pertumbuhan anak.'
                      : kasus.status === 'menunggu_data'
                        ? 'Konsulen meminta data tambahan. Lengkapi jawaban di bawah.'
                        : 'Pantau terus status kasus di halaman ini.'}
                </p>
              </div>
            </li>
          </ol>
        </div>

        {error ? (
          <div className="alertbanner" role="alert">
            <span>{error}</span>
          </div>
        ) : null}

        {permintaanMenunggu.length > 0 ? (
          <div className="card stack">
            <h2 className="h2">Permintaan data tambahan</h2>
            {permintaanMenunggu.map((p) => (
              <div key={p.id} className="callout callout--info">
                <span className="callout__icon" aria-hidden="true">
                  i
                </span>
                <span>
                  <strong>{p.konsulen ?? 'Konsulen'} meminta data:</strong> {p.isi}
                  <br />
                  <span className="sub">{formatTanggalJam(p.dibuatPada)}</span>
                </span>
              </div>
            ))}
            <div className="field">
              <label className="field__label" htmlFor="jawabanData">
                Jawaban Kader
              </label>
              <div className={'field__control' + (galatJawaban ? ' field__control--error' : '')}>
                <textarea
                  id="jawabanData"
                  rows={4}
                  value={jawaban}
                  onChange={(e) => {
                    setJawaban(e.target.value);
                    if (galatJawaban) setGalatJawaban('');
                  }}
                  placeholder="Tuliskan data atau penjelasan yang diminta Konsulen"
                />
              </div>
              {galatJawaban ? (
                <p className="field__error" role="alert">
                  {galatJawaban}
                </p>
              ) : (
                <p className="field__helper">
                  Setelah dikirim, status kasus kembali menjadi Dalam Telaah.
                </p>
              )}
            </div>
            <div className={styles.cardActions}>
              <Button onClick={kirimJawaban} loading={mengirim} loadingLabel="Mengirim…">
                Kirim data tambahan
              </Button>
            </div>
          </div>
        ) : null}

        {permintaanDijawab.length > 0 ? (
          <div className="card stack">
            <h2 className="h2">Data tambahan terkirim</h2>
            {permintaanDijawab.map((p) => (
              <div key={p.id} className={styles.noteItem}>
                <p className="sub">Diminta {formatTanggalJam(p.dibuatPada)}</p>
                <p className="body-sm">
                  <strong>Permintaan:</strong> {p.isi}
                </p>
                <p className="body-sm">
                  <strong>Jawaban Kader:</strong> {p.jawabanKader ?? '-'}
                </p>
                {p.waktuDijawab ? (
                  <p className="sub">Dijawab {formatTanggalJam(p.waktuDijawab)}</p>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {data.catatanTelaah.length > 0 ? (
          <div className="card stack">
            <h2 className="h2">Catatan telaah Konsulen</h2>
            {data.catatanTelaah.map((c) => (
              <div key={c.id} className={styles.noteItem}>
                <p className="body-sm">{c.isi}</p>
                <p className="sub">
                  {c.konsulen ?? 'Konsulen'} · {formatTanggalJam(c.waktu)}
                </p>
              </div>
            ))}
          </div>
        ) : null}

        <div className="card stack">
          <h2 className="h2">Catatan klinis Kader</h2>
          <p className="body-sm">{kasus.catatanKlinis}</p>
        </div>

        {kunjungan ? (
          <div className="card stack">
            <h2 className="h2">Kunjungan yang dieskalasi</h2>
            <p className="body-sm">
              {formatTanggalPanjang(kunjungan.tanggalUkur)} · {formatKg(kunjungan.beratKg)} ·{' '}
              {formatCm(kunjungan.tinggiCm)} · {kunjungan.alertLabel}
            </p>
          </div>
        ) : null}

        {riwayat.length > 1 ? (
          <div className="card stack">
            <h2 className="h2">Riwayat kunjungan</h2>
            <div className="table-wrap">
              <table className="table table--stack">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>BB</th>
                    <th>TB</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...riwayat].reverse().map((r) => (
                    <tr key={r.id}>
                      <td data-label="Tanggal">{formatTanggalPanjang(r.tanggalUkur)}</td>
                      <td data-label="BB">{formatKg(r.beratKg)}</td>
                      <td data-label="TB">{formatCm(r.tinggiCm)}</td>
                      <td data-label="Status">{r.alertLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>

      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </AppLayout>
  );
}
