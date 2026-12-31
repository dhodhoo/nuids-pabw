import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { AppLayout, Button, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { kaderNav, konsulenNav, waliNav } from '../../../core/navigation';
import type { NotifikasiItem } from '../../../core/types';
import { ridhoApi } from '../api';
import { formatTanggalJam } from '../../../core/format';
import styles from '../ridho.module.css';

// Notifikasi untuk Kader dan Konsulen.
// Dipakai di /kader/notifikasi dan /konsulen/notifikasi.
export function NotificationsPage({ peran }: { peran: 'kader' | 'konsulen' | 'orang_tua' }) {
  const { user } = useAuth();
  const [items, setItems] = useState<NotifikasiItem[]>([]);
  const [belumDibaca, setBelumDibaca] = useState(0);
  const [hanyaBelum, setHanyaBelum] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [prosesId, setProsesId] = useState('');

  async function muat(hanya: boolean) {
    setLoading(true);
    setError('');
    try {
      const res = await ridhoApi.notifikasi(hanya);
      setItems(res.data);
      setBelumDibaca(res.belumDibaca);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat notifikasi.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    muat(hanyaBelum);
  }, [hanyaBelum]);

  async function tandaiBaca(item: NotifikasiItem) {
    if (item.sudahDibaca) return;
    setProsesId(item.id);
    try {
      await ridhoApi.bacaNotifikasi(item.id);
      setItems((prev) =>
        hanyaBelum
          ? prev.filter((n) => n.id !== item.id)
          : prev.map((n) => (n.id === item.id ? { ...n, sudahDibaca: true } : n)),
      );
      setBelumDibaca((n) => Math.max(0, n - 1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menandai notifikasi.');
    } finally {
      setProsesId('');
    }
  }

  async function tandaiSemua() {
    try {
      await ridhoApi.bacaSemuaNotifikasi();
      if (hanyaBelum) setItems([]);
      else setItems((prev) => prev.map((n) => ({ ...n, sudahDibaca: true })));
      setBelumDibaca(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menandai semua notifikasi.');
    }
  }

  return (
    <AppLayout
      title="Notifikasi"
      roleLabel={peran === 'kader' ? 'Kader Posyandu' : peran === 'konsulen' ? 'Konsulen' : 'Orang Tua/Wali'}
      nav={peran === 'kader' ? kaderNav : peran === 'konsulen' ? konsulenNav : waliNav}
      userName={user?.nama ?? 'Pengguna'}
      userMeta={peran === 'kader' ? 'Kader' : peran === 'konsulen' ? 'Konsulen' : 'Orang Tua/Wali'}
      back={peran === 'kader' ? '/kader/antrean' : peran === 'konsulen' ? '/konsulen/tinjauan' : '/wali'}
    >
      <div className="stack">
        <div className="row row--between">
          <div>
            <h1 className="h1">Notifikasi</h1>
            <p className="sub">{belumDibaca} belum dibaca</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={tandaiSemua}
            disabled={belumDibaca === 0}
          >
            Tandai semua dibaca
          </Button>
        </div>

        <div className="segment" role="group" aria-label="Filter notifikasi">
          <button
            type="button"
            className="segment__item"
            aria-pressed={!hanyaBelum}
            onClick={() => setHanyaBelum(false)}
          >
            Semua
          </button>
          <button
            type="button"
            className="segment__item"
            aria-pressed={hanyaBelum}
            onClick={() => setHanyaBelum(true)}
          >
            Belum dibaca
          </button>
        </div>

        {error ? (
          <div className="alertbanner" role="alert">
            <span>{error}</span>
          </div>
        ) : null}

        {loading ? (
          <div className="stack">
            <div className="skeleton" style={{ height: 84 }} />
            <div className="skeleton" style={{ height: 84 }} />
          </div>
        ) : items.length === 0 ? (
          <div className="card">
            <div className="row">
              <Bell size={20} aria-hidden="true" />
              <p className="h3">Belum ada notifikasi</p>
            </div>
            <p className="sub">
              {hanyaBelum
                ? 'Semua notifikasi sudah dibaca.'
                : 'Notifikasi baru akan muncul di sini.'}
            </p>
          </div>
        ) : (
          <div className={styles.list}>
            {items.map((item) => (
              <article
                key={item.id}
                className="card stack"
                style={{ gap: 8, borderLeft: item.sudahDibaca ? undefined : '3px solid var(--primary)' }}
              >
                <div className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <p className="h3">{item.judul}</p>
                    <p className="sub">{formatTanggalJam(item.dibuatPada)}</p>
                  </div>
                  {item.sudahDibaca ? (
                    <StatusBadge label="Dibaca" status="ok" size="sm" />
                  ) : (
                    <StatusBadge label="Baru" status="info" size="sm" />
                  )}
                </div>
                <p className="body-sm">{item.isi}</p>
                <div className={styles.cardActions}>
                  {item.tautan ? (
                    <Link
                      to={item.tautan}
                      className="btn btn--secondary btn--sm"
                      onClick={() => {
                        if (!item.sudahDibaca) void tandaiBaca(item);
                      }}
                    >
                      Buka
                    </Link>
                  ) : null}
                  {!item.sudahDibaca ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={prosesId === item.id}
                      onClick={() => tandaiBaca(item)}
                    >
                      Tandai dibaca
                    </Button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
