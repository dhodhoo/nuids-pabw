import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Button, Skeleton } from '../components';
import { useAuth } from './auth';
import { ApiError } from './api';
import { pendaftaranApi } from './endpoints';
import { kaderNav } from './navigation';
import { AppLayout } from '../components/AppLayout';
import type { InfoAjakan } from './types';

// Kader yang diundang membuka tautan ajakan, meninjau Posyandu, lalu menerima.
export function TerimaAjakanPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const navigate = useNavigate();
  const { user, muatUlangProfil } = useAuth();
  const [info, setInfo] = useState<InfoAjakan | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [loading, setLoading] = useState(false);
  const [sukses, setSukses] = useState('');

  const muat = useCallback(async () => {
    if (!token) {
      setGalat('Tautan ajakan tidak lengkap.');
      setMemuat(false);
      return;
    }
    setMemuat(true);
    try {
      setInfo(await pendaftaranApi.infoAjakan(token));
    } catch (err) {
      setGalat(err instanceof Error ? err.message : 'Tautan ajakan tidak valid.');
    } finally {
      setMemuat(false);
    }
  }, [token]);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function terima() {
    setLoading(true);
    setGalat('');
    try {
      const res = await pendaftaranApi.terimaAjakan(token);
      setSukses(res.pesan);
      await muatUlangProfil();
      setTimeout(() => navigate('/kader/antrean', { replace: true }), 1200);
    } catch (err) {
      setGalat(err instanceof ApiError ? err.message : 'Gagal menerima ajakan.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout
      title="Ajakan Kader"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back="/kader/posyandu"
    >
      <div className="stack" style={{ maxWidth: 600 }}>
        <h1 className="h1">Ajakan menjadi Kader</h1>
        {memuat ? <Skeleton height={180} /> : null}
        {!memuat && galat ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{galat}</span>
          </div>
        ) : null}
        {!memuat && info ? (
          <div className="card stack">
            <div className="row">
              <ShieldCheck size={24} aria-hidden="true" color="var(--primary)" />
              <div>
                <h2 className="h2">{info.posyandu.nama}</h2>
                <p className="sub">
                  {[info.posyandu.alamat, info.posyandu.kota].filter(Boolean).join(' · ') || 'Alamat belum diisi'}
                </p>
              </div>
            </div>
            <p className="body-sm">
              Kader <strong>{info.kader.nama}</strong> ({info.kader.email}) mengajak Anda bergabung sebagai
              Kader di Posyandu ini. Setelah menerima, akun Anda terverifikasi dan dapat mengakses data
              Posyandu.
            </p>
            {sukses ? (
              <div className="callout callout--info">
                <span className="callout__icon" aria-hidden="true">✓</span>
                <span>{sukses}</span>
              </div>
            ) : (
              <Button onClick={() => void terima()} loading={loading} loadingLabel="Memproses…">
                Terima ajakan
              </Button>
            )}
            <Link className="btn btn--secondary" to="/kader/posyandu">
              Kembali ke panel Posyandu
            </Link>
          </div>
        ) : null}
      </div>
    </AppLayout>
  );
}
