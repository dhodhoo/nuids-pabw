import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarClock, CheckCircle2, ChevronRight, Search, TriangleAlert, Users } from 'lucide-react';
import { AppLayout, Button, EmptyState, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import type { AntreanResponse, ItemAntrean } from '../../../core/types';
import { ridhoApi } from '../api';
import { alertKeStatus, formatTanggalPanjang } from '../../../core/format';
import { kaderNav } from '../../../core/navigation';
import styles from '../ridho.module.css';

type Filter = '' | 'belum' | 'tindak';

// Warna garis tepi kartu mengikuti tingkat perhatian anak.
function nadaKartu(item: ItemAntrean): 'danger' | 'warn' | 'ok' | 'info' {
  const alert = item.kunjunganTerakhir?.alert;
  if (alert === 'konsultasi') return 'danger';
  if (alert === 'pemantauan') return 'warn';
  if (alert === 'aman') return 'ok';
  return 'info';
}

// SD-03 A1 — Antrean anak hari ini untuk Kader.
// Tata letak: ringkasan cakupan hari ini → pencarian & filter → daftar "Belum diukur" (kartu
// lengkap dengan aksi utama) dan "Sudah diukur" (baris ringkas).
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

  const totalAnak = ringkasan?.totalAnak ?? 0;
  const sudah = ringkasan?.sudahDiukurHariIni ?? 0;
  const belum = ringkasan?.belumDiukurHariIni ?? 0;
  const cakupan = totalAnak > 0 ? Math.round((sudah / totalAnak) * 100) : 0;

  // Kartu anak yang belum diukur hari ini: identitas, hasil terakhir, status eskalasi, aksi.
  function kartu(item: ItemAntrean) {
    const kunjungan = item.kunjunganTerakhir;
    const hasilTerakhir = () =>
      navigate(kunjungan ? `/kader/hasil/${item.id}?kunjungan=${kunjungan.id}` : `/kader/hasil/${item.id}`);
    return (
      <article key={item.id} className="card stack antrean-card" data-tone={nadaKartu(item)}>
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
                <StatusBadge label="Belum pernah diukur" status="info" size="sm" />
              )}
            </div>
            <p className="sub" style={{ marginTop: 4 }}>
              {kunjungan
                ? `Terakhir ${formatTanggalPanjang(kunjungan.tanggalUkur)} · ${kunjungan.beratKg.toLocaleString('id-ID')} kg · ${kunjungan.tinggiCm.toLocaleString('id-ID')} cm`
                : 'Belum ada kunjungan tercatat'}
            </p>
          </div>
        </div>

        {item.eskalasi ? (
          <p className="sub antrean-card__kasus">
            Eskalasi <strong>{item.eskalasi.kode}</strong> ·{' '}
            <StatusBadge label={item.eskalasi.statusLabel} status="info" size="sm" />
          </p>
        ) : item.belumDieskalasi ? (
          <p className="sub antrean-card__kasus">
            <StatusBadge label="Perlu dieskalasi" status="danger" size="sm" />
            <span>Hasil konsultasi belum diajukan ke Konsulen.</span>
          </p>
        ) : null}

        <div className={styles.cardActions}>
          <Button size="sm" onClick={() => navigate(`/kader/kunjungan/${item.id}`)}>
            Catat kunjungan
          </Button>
          {kunjungan && !item.diukurHariIni ? (
            <Button size="sm" variant="secondary" onClick={hasilTerakhir}>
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
            <Button size="sm" variant="danger" onClick={() => navigate(`/kader/eskalasi/${item.id}`)}>
              Ajukan eskalasi
            </Button>
          ) : null}
        </div>
      </article>
    );
  }

  // Baris ringkas untuk anak yang sudah diukur hari ini.
  function baris(item: ItemAntrean) {
    const kunjungan = item.kunjunganTerakhir;
    return (
      <article key={item.id} className="card antrean-row" data-tone={nadaKartu(item)}>
        <span className="avatar avatar--sm" aria-hidden="true">
          {item.inisial}
        </span>
        <div className="grow antrean-row__body">
          <p className="antrean-row__name">
            {item.nama}
            {kunjungan ? (
              <StatusBadge label={kunjungan.alertLabel ?? '-'} status={alertKeStatus(kunjungan.alert)} size="sm" />
            ) : null}
          </p>
          <p className="sub">
            {item.umur} · {kunjungan ? `${kunjungan.beratKg.toLocaleString('id-ID')} kg · ${kunjungan.tinggiCm.toLocaleString('id-ID')} cm` : 'Tidak ada data'}
            {item.eskalasi ? ` · Eskalasi: ${item.eskalasi.statusLabel}` : ''}
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={() => navigate(`/kader/hasil/${item.id}`)}>
          Lihat hasil
        </Button>
      </article>
    );
  }

  const chips: [Filter, string, number][] = [
    ['', 'Semua', ringkasan?.totalAnak ?? 0],
    ['belum', 'Belum diukur hari ini', belum],
    ['tindak', 'Perlu tindak lanjut', ringkasan?.perluTindakLanjut ?? 0],
  ];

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
          <section className="card stack antrean-hero" aria-label="Ringkasan hari ini">
            <div className="antrean-hero__top">
              <div>
                <p className="sub">Cakupan pengukuran hari ini</p>
                <p className="antrean-hero__value">
                  {sudah}
                  <span className="antrean-hero__total"> / {totalAnak} anak</span>
                </p>
                <p className="sub">
                  {belum === 0 ? 'Semua anak sudah diukur hari ini.' : `${belum} anak belum diukur hari ini.`}
                </p>
              </div>
              <span className={'antrean-hero__pct antrean-hero__pct--' + (cakupan >= 80 ? 'ok' : cakupan >= 40 ? 'warn' : 'low')}>
                {cakupan}%
              </span>
            </div>
            <div
              className="antrean-progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={cakupan}
              aria-label="Cakupan pengukuran hari ini"
            >
              <span className="antrean-progress__fill" style={{ width: `${cakupan}%` }} />
            </div>
            <div className="antrean-kpis">
              <Link to="/kader/anak" className="antrean-kpi">
                <span className="antrean-kpi__icon antrean-kpi__icon--primary">
                  <Users size={18} aria-hidden="true" />
                </span>
                <span className="antrean-kpi__text">
                  <strong>{ringkasan.daftarPemantauan}</strong> dalam pemantauan
                </span>
              </Link>
              <button
                type="button"
                className="antrean-kpi antrean-kpi--warn"
                onClick={() => setFilter((f) => (f === 'tindak' ? '' : 'tindak'))}
                aria-pressed={filter === 'tindak'}
              >
                <span className="antrean-kpi__icon antrean-kpi__icon--warn">
                  <TriangleAlert size={18} aria-hidden="true" />
                </span>
                <span className="antrean-kpi__text">
                  <strong>{ringkasan.perluTindakLanjut}</strong> perlu tindak lanjut
                </span>
              </button>
              <div className="antrean-kpi antrean-kpi--danger">
                <span className="antrean-kpi__icon antrean-kpi__icon--danger">
                  <TriangleAlert size={18} aria-hidden="true" />
                </span>
                <span className="antrean-kpi__text">
                  <strong>{ringkasan.belumDieskalasi}</strong> belum dieskalasi
                </span>
              </div>
              <div className="antrean-kpi antrean-kpi--info">
                <span className="antrean-kpi__icon antrean-kpi__icon--info">
                  <Users size={18} aria-hidden="true" />
                </span>
                <span className="antrean-kpi__text">
                  <strong>{ringkasan.menungguConsent}</strong> menunggu consent
                </span>
              </div>
            </div>
            <p className="sub antrean-hero__meta">
              <Link className="link body-sm" to="/kader/anak">
                Kelola daftar anak
              </Link>
              <span className="antrean-hero__dot" aria-hidden="true">·</span>
              <span>
                {ringkasan.totalAnak} anak terdaftar · {ringkasan.menungguConsent} menunggu consent ·{' '}
                {ringkasan.belumAktif} belum aktif
              </span>
            </p>
          </section>
        ) : null}

        <div className="callout callout--info antrean-reminder">
          <div className="antrean-reminder__text">
            <span className="callout__icon" aria-hidden="true">
              <CalendarClock size={14} />
            </span>
            <div className="grow">
              <p className="body-sm" style={{ fontWeight: 700 }}>
                Jadwal Posyandu berikutnya
              </p>
              <p className="body-sm">
                {ringkasan?.reminderAktif
                  ? `${formatTanggalPanjang(ringkasan.reminderAktif.tanggalPosyandu)} pukul ${ringkasan.reminderAktif.jam ?? '08:00'} · ${ringkasan.reminderAktif.jumlahPenerima} wali menerima pengingat`
                  : 'Belum ada jadwal Posyandu aktif. Atur reminder agar wali menerima pengingat.'}
              </p>
            </div>
          </div>
          <Link className="btn btn--secondary btn--sm" to="/kader/reminder">
            Atur reminder
          </Link>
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
            {chips.map(([nilai, label, jumlah]) => (
              <button
                key={nilai}
                type="button"
                className="chip"
                aria-pressed={filter === nilai}
                onClick={() => setFilter(nilai)}
              >
                {label}
                <span className="chip__count">{jumlah}</span>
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
            title={query || filter ? 'Tidak ada anak yang cocok' : 'Belum ada anak terdaftar'}
            description={query || filter ? 'Ubah kata kunci atau filter untuk melihat anak lain.' : 'Daftarkan anak terlebih dahulu di menu Anak.'}
            icon={Search}
            action={
              !query && !filter ? (
                <Link className="btn btn--sm" to="/kader/anak/tambah">
                  Tambah anak
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="stack">
            {!query && !filter && belumDiukur.length === 0 && sudahDiukur.length > 0 ? (
              <div className="callout callout--ok" role="status">
                <span className="callout__icon" aria-hidden="true">
                  <CheckCircle2 size={14} />
                </span>
                <span>
                  Semua anak sudah diukur hari ini. Hasil pengukuran ada di daftar “Sudah diukur” di
                  bawah.
                </span>
              </div>
            ) : null}
            {belumDiukur.length > 0 ? (
              <>
                <h2 className="group-title">Belum diukur hari ini · {belumDiukur.length}</h2>
                <div className="card-grid card-grid--2">{belumDiukur.map(kartu)}</div>
              </>
            ) : null}
            {sudahDiukur.length > 0 ? (
              <>
                <h2 className="group-title">Sudah diukur hari ini · {sudahDiukur.length}</h2>
                <div className="stack antrean-rows">{sudahDiukur.map(baris)}</div>
              </>
            ) : null}
          </div>
        )}

        <details className="antrean-legend card">
          <summary className="antrean-legend__summary">
            Apa arti status pada kartu anak?
            <ChevronRight size={18} aria-hidden="true" className="antrean-legend__chev" />
          </summary>
          <ul className="antrean-legend__list">
            <li>
              <StatusBadge label="Perlu Konsultasi" status="danger" size="sm" />
              <span>Berat/tinggi badan jauh di bawah standar (≤ −3 SD). Ajukan eskalasi ke Konsulen hari ini.</span>
            </li>
            <li>
              <StatusBadge label="Perlu Pemantauan" status="warn" size="sm" />
              <span>Agak di bawah standar (−3 s.d. −2 SD). Ukur ulang bulan depan dan beri rekomendasi gizi.</span>
            </li>
            <li>
              <StatusBadge label="Aman" status="ok" size="sm" />
              <span>Dalam rentang normal (−2 s.d. +2 SD). Lanjutkan penimbangan rutin.</span>
            </li>
            <li>
              <span className="antrean-legend__stripe" aria-hidden="true" />
              <span>Garis warna di tepi kiri kartu mengikuti status terakhir anak.</span>
            </li>
          </ul>
        </details>
      </div>
    </AppLayout>
  );
}
