import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { AppLayout, Button, EmptyState, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import type { AntreanResponse, ItemAntrean } from '../../../core/types';
import { ridhoApi } from '../api';
import { alertKeStatus, formatTanggalPanjang } from '../../../core/format';
import { kaderNav } from '../../../core/navigation';
import styles from '../ridho.module.css';

type Filter = '' | 'belum' | 'tindak';

// SD-03 A1 — Antrean anak hari ini untuk Kader.
export function AntreanPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<AntreanResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('');

  const muat = useCallback(async (q: string, f: Filter) => {
    setLoading(true);
    setError('');
    try {
      const res = await ridhoApi.antreanKader({ q: q.trim() || undefined, filter: f || undefined });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat antrean.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      muat(query, filter);
    }, query ? 300 : 0);
    return () => clearTimeout(timer);
  }, [query, filter, muat]);

  const items = data?.items ?? [];
  const ringkasan = data?.ringkasan;

  // Urutkan: Perlu Konsultasi → Pemantauan → Aman/belum diukur.
  const bobot = (item: ItemAntrean) => {
    const alert = item.kunjunganTerakhir?.alert;
    if (alert === 'konsultasi') return 0;
    if (alert === 'pemantauan') return 1;
    return 2;
  };
  const urut = (list: ItemAntrean[]) => [...list].sort((a, b) => bobot(a) - bobot(b));
  const belumDiukur = urut(items.filter((i) => !i.diukurHariIni));
  const sudahDiukur = urut(items.filter((i) => i.diukurHariIni));

  function kartu(item: ItemAntrean) {
    const kunjungan = item.kunjunganTerakhir;
    return (
      <article key={item.id} className="card stack" style={{ gap: 8 }}>
        <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
          <span className="avatar" aria-hidden="true">
            {item.inisial}
          </span>
          <div className="grow">
            <div className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
              <div>
                <p className="h3">{item.nama}</p>
                <p className="sub">
                  {item.umur} · {item.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'} · Ibu{' '}
                  {item.namaIbu ?? '-'}
                </p>
              </div>
              {kunjungan ? (
                <StatusBadge
                  label={kunjungan.alertLabel ?? 'Belum ada hasil'}
                  status={alertKeStatus(kunjungan.alert)}
                  size="sm"
                />
              ) : (
                <StatusBadge label="Belum diukur" status="info" size="sm" />
              )}
            </div>
            <p className="sub" style={{ marginTop: 4 }}>
              {kunjungan
                ? `Terakhir ${formatTanggalPanjang(kunjungan.tanggalUkur)} · ${kunjungan.beratKg.toLocaleString('id-ID')} kg · ${kunjungan.tinggiCm.toLocaleString('id-ID')} cm`
                : 'Belum ada kunjungan tercatat'}
            </p>
          </div>
        </div>

        <div className={styles.inlineRow}>
          {item.diukurHariIni ? (
            <StatusBadge label="Sudah diukur hari ini" status="ok" size="sm" />
          ) : (
            <StatusBadge label="Belum diukur hari ini" status="info" size="sm" />
          )}
          {item.eskalasi ? (
            <StatusBadge label={item.eskalasi.statusLabel} status="info" size="sm" />
          ) : item.belumDieskalasi ? (
            <StatusBadge label="Perlu dieskalasi" status="danger" size="sm" />
          ) : null}
          {item.masukPemantauan ? <StatusBadge label="Pemantauan" status="warn" size="sm" /> : null}
        </div>

        {item.eskalasi ? (
          <p className="sub">
            Kasus {item.eskalasi.kode} · {item.eskalasi.statusLabel}
          </p>
        ) : null}

        <div className={styles.cardActions}>
          <Button
            size="sm"
            onClick={() =>
              navigate(
                item.diukurHariIni && kunjungan
                  ? `/kader/hasil/${item.id}?kunjungan=${kunjungan.id}`
                  : `/kader/kunjungan/${item.id}`,
              )
            }
          >
            {item.diukurHariIni ? 'Lihat hasil' : 'Catat kunjungan'}
          </Button>
          {kunjungan && !item.diukurHariIni ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                navigate(`/kader/hasil/${item.id}?kunjungan=${kunjungan.id}`)
              }
            >
              Hasil terakhir
            </Button>
          ) : null}
          {item.eskalasi ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate(`/kader/eskalasi/status/${item.eskalasi?.id}`)}
            >
              Status eskalasi
            </Button>
          ) : item.belumDieskalasi ? (
            <Button
              size="sm"
              variant="danger"
              onClick={() => navigate(`/kader/eskalasi/${item.id}`)}
            >
              Ajukan eskalasi
            </Button>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    <AppLayout
      title="Antrean hari ini"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      back={false}
      userMeta={`Kader · ${data?.posyandu?.nama ?? 'Posyandu'}`}
    >
      <div className="stack">
        <div className="row row--between" style={{ alignItems: 'flex-end' }}>
          <div>
            <p className="sub">{data?.posyandu?.nama ?? 'Posyandu'}</p>
            <p className="h1">{formatTanggalPanjang(data?.tanggal ?? new Date().toISOString())}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => muat(query, filter)} loading={loading} loadingLabel="Memuat…">
            Muat ulang
          </Button>
        </div>

        {ringkasan ? (
          <div className="stats stats--auto">
            <div className="stat stat--primary">
              <span className="stat__value">{ringkasan.totalAnak}</span>
              <span className="stat__label">Anak terdaftar</span>
            </div>
            <div className="stat stat--ok">
              <span className="stat__value">{ringkasan.sudahDiukurHariIni}</span>
              <span className="stat__label">Sudah diukur hari ini</span>
            </div>
            <div className="stat stat--info">
              <span className="stat__value">{ringkasan.belumDiukurHariIni}</span>
              <span className="stat__label">Belum diukur hari ini</span>
            </div>
            <div className={`stat ${ringkasan.belumDieskalasi > 0 ? 'stat--danger' : 'stat--ok'}`}>
              <span className="stat__value">{ringkasan.belumDieskalasi}</span>
              <span className="stat__label">Belum dieskalasi</span>
            </div>
            <div className={`stat ${ringkasan.menungguConsent > 0 ? 'stat--warn' : 'stat--ok'}`}>
              <span className="stat__value">{ringkasan.menungguConsent}</span>
              <span className="stat__label">Menunggu consent</span>
            </div>
          </div>
        ) : null}

        <div className="card stack" style={{ gap: 8 }}>
          <div className="row row--between" style={{ flexWrap: 'wrap', gap: 8 }}>
            <div>
              <p className="body-sm" style={{ fontWeight: 600 }}>Jadwal kunjungan berikutnya</p>
              <p className="sub">
                {ringkasan?.reminderAktif
                  ? `${formatTanggalPanjang(ringkasan.reminderAktif.tanggalPosyandu)} pukul ${ringkasan.reminderAktif.jam ?? '08:00'} · ${ringkasan.reminderAktif.jumlahPenerima} wali`
                  : 'Belum ada jadwal Posyandu aktif.'}
              </p>
            </div>
            <Link className="btn btn--secondary btn--sm" to="/kader/reminder">
              {ringkasan?.reminderAktif ? 'Atur reminder' : 'Atur reminder'}
            </Link>
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <Link className="link body-sm backlink" to="/kader/anak">Kelola daftar anak →</Link>
            <span className="sub">·</span>
            <span className="sub">
              {ringkasan?.totalAnak ?? 0} anak terdaftar · {ringkasan?.menungguConsent ?? 0} menunggu consent · {ringkasan?.belumAktif ?? 0} belum aktif
            </span>
          </div>
        </div>

        <div className="card stack" style={{ gap: 12 }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label className="field__label" htmlFor="cari-anak">
              Cari anak
            </label>
            <div className="field__control">
              <Search size={18} aria-hidden="true" style={{ marginLeft: 12, color: 'var(--text-muted)' }} />
              <input
                id="cari-anak"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nama, NIK, atau nama ibu"
              />
            </div>
          </div>
          <div className="chips" role="group" aria-label="Filter antrean">
            {(
              [
                ['', 'Semua'],
                ['belum', 'Belum diukur hari ini'],
                ['tindak', 'Perlu tindak lanjut'],
              ] as [Filter, string][]
            ).map(([nilai, label]) => (
              <button
                key={nilai}
                type="button"
                className="chip"
                aria-pressed={filter === nilai}
                onClick={() => setFilter(nilai)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="alertbanner" role="alert">
            <strong>Gagal memuat antrean</strong>
            <span>{error}</span>
            <div>
              <Button size="sm" variant="secondary" onClick={() => muat(query, filter)}>
                Coba lagi
              </Button>
            </div>
          </div>
        ) : null}

        {loading && !data ? (
          <div className="list">
            <div className="skeleton" style={{ height: 120 }} />
            <div className="skeleton" style={{ height: 120 }} />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Tidak ada anak yang cocok"
            description="Ubah kata kunci atau filter untuk melihat anak lain."
            icon={Search}
          />
        ) : (
          <div className="stack">
            {belumDiukur.length > 0 ? (
              <>
                <h2 className="group-title">Belum diukur ({belumDiukur.length})</h2>
                <div className="card-grid card-grid--2">{belumDiukur.map(kartu)}</div>
              </>
            ) : null}
            {sudahDiukur.length > 0 ? (
              <>
                <h2 className="group-title">Sudah diukur hari ini ({sudahDiukur.length})</h2>
                <div className="card-grid card-grid--2">{sudahDiukur.map(kartu)}</div>
              </>
            ) : null}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
