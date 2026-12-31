import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, UserPlus } from 'lucide-react';
import { AppLayout, Button, EmptyState, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { anakApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import {
  alertKeStatus,
  alertLabel,
  formatRupiah,
  labelStatusAnak,
  statusAnakKeBadge,
} from '../../../core/format';
import type { ItemAntrean } from '../../../core/types';

// SD-02 / UC-02 — Daftar anak Posyandu untuk Kader (3 kelompok status).
export function DaftarAnakPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<ItemAntrean[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const muat = useCallback(async (q: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await anakApi.daftar(q.trim() || undefined);
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar anak.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void muat(query), query ? 300 : 0);
    return () => clearTimeout(timer);
  }, [query, muat]);

  const menungguConsent = items.filter((a) => a.status === 'menunggu_consent');
  const menungguProfil = items.filter((a) => a.status === 'menunggu_profil');
  const aktif = items.filter((a) => a.status === 'aktif');
  const ditangguhkan = items.filter((a) => a.status === 'ditangguhkan');

  function kartuAnak(a: ItemAntrean, mode: 'consent' | 'profil' | 'aktif') {
    const kunjungan = a.kunjunganTerakhir;
    return (
      <button
        key={a.id}
        type="button"
        className="card card--clickable"
        style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
        onClick={() => navigate(`/kader/anak/${a.id}`)}
      >
        <span className="avatar" aria-hidden="true">
          {a.inisial}
        </span>
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
            <div>
              <p className="h3">{a.nama}</p>
              <p className="sub">
                {a.umur} · Ibu {a.namaIbu ?? '-'}
              </p>
            </div>
            {mode === 'consent' ? (
              <StatusBadge label="Menunggu Consent" status="warn" size="sm" />
            ) : mode === 'profil' ? (
              <StatusBadge label="Menunggu Profil" status="warn" size="sm" />
            ) : kunjungan ? (
              <StatusBadge label={kunjungan.alertLabel ?? alertLabel(kunjungan.alert)} status={alertKeStatus(kunjungan.alert)} size="sm" />
            ) : (
              <StatusBadge label="Belum diukur" status="info" size="sm" />
            )}
          </div>
          <p className="sub" style={{ marginTop: 6 }}>
            {mode === 'consent'
              ? 'Data lengkap terkunci sampai consent aktif'
              : mode === 'profil'
                ? 'Consent aktif · lengkapi alergi & anggaran'
                : `Alergi: ${a.alergi ?? '-'} · Anggaran ${formatRupiah(a.anggaranHarian)}`}
          </p>
          {mode === 'profil' ? (
            <span className="link body-sm" style={{ display: 'inline-block', marginTop: 6 }}>
              Lengkapi profil →
            </span>
          ) : null}
        </div>
      </button>
    );
  }

  return (
    <AppLayout
      title="Daftar anak"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back={false}
    >
      <div className="stack">
        <div className="row row--between">
          <div>
            <h1 className="h1">Daftar anak</h1>
            <p className="sub">{user?.namaPosyandu ?? 'Posyandu'} · {items.length} anak</p>
          </div>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <Link className="btn btn--secondary" to="/kader/wali">
              Akun wali
            </Link>
            <Button onClick={() => navigate('/kader/anak/tambah')}>
              <Plus size={16} aria-hidden="true" /> Tambah anak
            </Button>
          </div>
        </div>

        <div className="field" style={{ marginBottom: 0 }}>
          <label className="field__label" htmlFor="cari-anak-daftar">
            Cari anak
          </label>
          <div className="field__control">
            <Search size={18} aria-hidden="true" style={{ marginLeft: 12, color: 'var(--text-muted)' }} />
            <input
              id="cari-anak-daftar"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nama, NIK, atau nama ibu"
            />
          </div>
        </div>

        {error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        {loading && items.length === 0 ? (
          <div className="stack">
            <Skeleton height={88} />
            <Skeleton height={88} />
            <Skeleton height={88} />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Belum ada anak"
            description={query ? 'Tidak ada anak yang cocok dengan pencarian.' : 'Tambahkan anak pertama di Posyandu Anda.'}
            icon={UserPlus}
            action={
              !query ? (
                <Button onClick={() => navigate('/kader/anak/tambah')}>
                  <Plus size={16} aria-hidden="true" /> Tambah anak
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="stack">
            {menungguConsent.length > 0 ? (
              <section className="stack" style={{ gap: 10 }}>
                <h2 className="h3" style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Menunggu consent ({menungguConsent.length})
                </h2>
                {menungguConsent.map((a) => kartuAnak(a, 'consent'))}
              </section>
            ) : null}
            {menungguProfil.length > 0 ? (
              <section className="stack" style={{ gap: 10 }}>
                <h2 className="h3" style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Menunggu profil ({menungguProfil.length})
                </h2>
                {menungguProfil.map((a) => kartuAnak(a, 'profil'))}
              </section>
            ) : null}
            {aktif.length > 0 ? (
              <section className="stack" style={{ gap: 10 }}>
                <h2 className="h3" style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Aktif ({aktif.length})
                </h2>
                {aktif.map((a) => kartuAnak(a, 'aktif'))}
              </section>
            ) : null}
            {ditangguhkan.length > 0 ? (
              <section className="stack" style={{ gap: 10 }}>
                <h2 className="h3" style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Ditangguhkan ({ditangguhkan.length})
                </h2>
                {ditangguhkan.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="card card--clickable"
                    style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
                    onClick={() => navigate(`/kader/anak/${a.id}`)}
                  >
                    <span className="avatar" aria-hidden="true">{a.inisial}</span>
                    <div className="grow">
                      <div className="row row--between">
                        <div>
                          <p className="h3">{a.nama}</p>
                          <p className="sub">{a.umur} · Ibu {a.namaIbu ?? '-'}</p>
                        </div>
                        <StatusBadge label={labelStatusAnak(a.status)} status={statusAnakKeBadge(a.status)} size="sm" />
                      </div>
                    </div>
                  </button>
                ))}
              </section>
            ) : null}
          </div>
        )}

        <p className="sub" style={{ textAlign: 'center' }}>
          <Link className="link backlink" to="/kader/antrean">← Kembali ke antrean hari ini</Link>
        </p>
      </div>
    </AppLayout>
  );
}
