import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MailPlus, Plus, Search, UserRound } from 'lucide-react';
import { AppLayout, Button, EmptyState, Skeleton, StatusBadge, Toast } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { kaderWaliApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import { formatTanggalJam } from '../../../core/format';
import type { WaliAkunRingkas } from '../../../core/types';

// SD-02 / UC-02 — Daftar akun wali Posyandu (dibuat terpisah dari data anak).
export function DaftarWaliPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<WaliAkunRingkas[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [proses, setProses] = useState('');
  const [undanganDemo, setUndanganDemo] = useState<Record<string, string>>({});

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await kaderWaliApi.daftar();
      setItems(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar akun wali.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  const kata = query.trim().toLowerCase();
  const tersaring = kata
    ? items.filter(
        (w) =>
          w.nama.toLowerCase().includes(kata) ||
          w.email.toLowerCase().includes(kata) ||
          (w.username ?? '').toLowerCase().includes(kata),
      )
    : items;
  const menunggu = tersaring.filter((w) => w.statusAkun !== 'aktif');
  const aktif = tersaring.filter((w) => w.statusAkun === 'aktif');

  async function kirimUlang(w: WaliAkunRingkas) {
    setProses(`kirim:${w.id}`);
    try {
      const res = await kaderWaliApi.kirimUlang(w.id);
      if (res.tautanDemo) setUndanganDemo((prev) => ({ ...prev, [w.id]: res.tautanDemo as string }));
      setToast(`Undangan aktivasi untuk ${w.nama} dikirim ulang.`);
      await muat();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal mengirim ulang undangan.');
    } finally {
      setProses('');
    }
  }

  async function batalkan(w: WaliAkunRingkas) {
    setProses(`batal:${w.id}`);
    try {
      await kaderWaliApi.batalkanUndangan(w.id);
      setToast(`Undangan aktivasi untuk ${w.nama} dibatalkan.`);
      await muat();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal membatalkan undangan.');
    } finally {
      setProses('');
    }
  }

  function kartuWali(w: WaliAkunRingkas) {
    const aktifAkun = w.statusAkun === 'aktif';
    const demo = undanganDemo[w.id];
    return (
      <div key={w.id} className="card stack" style={{ gap: 8 }}>
        <div className="row row--between" style={{ alignItems: 'flex-start', gap: 8 }}>
          <div className="row" style={{ gap: 12, alignItems: 'flex-start', minWidth: 0 }}>
            <span className="avatar" aria-hidden="true">
              <UserRound size={18} />
            </span>
            <div style={{ minWidth: 0 }}>
              <p className="h3">{w.nama}</p>
              <p className="sub">
                {w.email} · @{w.username ?? '-'}
              </p>
              <p className="sub">HP {w.kontak ?? '-'}</p>
            </div>
          </div>
          <StatusBadge
            label={aktifAkun ? 'Akun aktif' : 'Menunggu aktivasi'}
            status={aktifAkun ? 'ok' : 'warn'}
            size="sm"
          />
        </div>
        <p className="sub">
          {w.jumlahAnak > 0
            ? `Tertaut ke ${w.jumlahAnak} anak`
            : 'Belum ditautkan ke anak mana pun'}
          {w.undangan && !aktifAkun ? (
            <>
              {' '}
              · undangan {w.undangan.status === 'menunggu' ? 'berlaku sampai' : w.undangan.status}{' '}
              {w.undangan.status === 'menunggu' ? formatTanggalJam(w.undangan.kedaluwarsa) : ''}
            </>
          ) : null}
        </p>
        {!aktifAkun ? (
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void kirimUlang(w)}
              loading={proses === `kirim:${w.id}`}
              loadingLabel="Mengirim ulang…"
            >
              <MailPlus size={14} aria-hidden="true" /> Kirim ulang undangan
            </Button>
            {w.undangan?.status === 'menunggu' ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void batalkan(w)}
                loading={proses === `batal:${w.id}`}
                loadingLabel="Membatalkan…"
              >
                Batalkan undangan
              </Button>
            ) : null}
          </div>
        ) : null}
        {demo ? (
          <div className="callout callout--warn">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>
              Email masih mock. Tautan aktivasi terbaru:{' '}
              <a className="link" href={demo} target="_blank" rel="noreferrer">
                buka tautan aktivasi
              </a>
            </span>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <AppLayout
      title="Akun wali"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back={false}
    >
      <div className="stack">
        <div className="row row--between">
          <div>
            <h1 className="h1">Akun wali</h1>
            <p className="sub">
              {user?.namaPosyandu ?? 'Posyandu'} · {items.length} akun wali
            </p>
          </div>
          <Button onClick={() => navigate('/kader/wali/tambah')}>
            <Plus size={16} aria-hidden="true" /> Tambah wali
          </Button>
        </div>

        <div className="field" style={{ marginBottom: 0 }}>
          <label className="field__label" htmlFor="cari-wali">
            Cari akun wali
          </label>
          <div className="field__control">
            <Search size={18} aria-hidden="true" style={{ marginLeft: 12, color: 'var(--text-muted)' }} />
            <input
              id="cari-wali"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nama, email, atau nama pengguna"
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
            <Skeleton height={96} />
            <Skeleton height={96} />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Belum ada akun wali"
            description="Buat akun wali lebih dulu, lalu tautkan anak ke akun tersebut saat menambah anak."
            icon={UserRound}
            action={
              <Button onClick={() => navigate('/kader/wali/tambah')}>
                <Plus size={16} aria-hidden="true" /> Tambah wali
              </Button>
            }
          />
        ) : tersaring.length === 0 ? (
          <EmptyState
            title="Tidak ada akun wali yang cocok"
            description="Ubah kata pencarian Anda."
            icon={Search}
          />
        ) : (
          <div className="stack">
            {menunggu.length > 0 ? (
              <section className="stack" style={{ gap: 10 }}>
                <h2 className="h3" style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Menunggu aktivasi ({menunggu.length})
                </h2>
                {menunggu.map(kartuWali)}
              </section>
            ) : null}
            {aktif.length > 0 ? (
              <section className="stack" style={{ gap: 10 }}>
                <h2 className="h3" style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Aktif ({aktif.length})
                </h2>
                {aktif.map(kartuWali)}
              </section>
            ) : null}
          </div>
        )}
      </div>
      {toast ? <Toast message={toast} onDone={() => setToast('')} /> : null}
    </AppLayout>
  );
}
