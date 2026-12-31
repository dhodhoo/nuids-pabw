import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, RefreshCw, Send, Sparkles, TriangleAlert } from 'lucide-react';
import { AppLayout, Button, Field, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { anakApi, rekomendasiApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import {
  formatRupiah,
  formatTanggalJam,
  labelStatusRekomendasi,
  labelWaktuMakan,
  statusRekomendasiKeBadge,
} from '../../../core/format';
import type { AnakDetailResponse, Rekomendasi } from '../../../core/types';

// SD-04 / UC-05 / UC-14 — Kader menyusun rekomendasi gizi + smart meal planner.
export function RekomendasiPage() {
  const { childId = '' } = useParams();
  const [search, setSearch] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [anakData, setAnakData] = useState<AnakDetailResponse['data'] | null>(null);
  const [daftar, setDaftar] = useState<Rekomendasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rekomendasi, setRekomendasi] = useState<Rekomendasi | null>(null);
  const [isi, setIsi] = useState('');
  const [pesanKader, setPesanKader] = useState('');
  const [galatSimpan, setGalatSimpan] = useState('');
  const [menyusun, setMenyusun] = useState(false);
  const [galatSusun, setGalatSusun] = useState('');
  const [proses, setProses] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const muat = useCallback(async () => {
    if (!childId) return;
    setLoading(true);
    setError('');
    try {
      const [detail, list] = await Promise.all([anakApi.detail(childId), rekomendasiApi.daftarAnak(childId)]);
      setAnakData(detail.data);
      setDaftar(list.data);
      const idDiminta = search.get('rekomendasi');
      const pilih =
        (idDiminta ? list.data.find((r) => r.id === idDiminta) : undefined) ?? list.data[0] ?? null;
      if (pilih) {
        setRekomendasi(pilih);
        setIsi(pilih.isi);
        setPesanKader(pilih.pesanKader ?? '');
      } else {
        setRekomendasi(null);
        setIsi('');
        setPesanKader('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data rekomendasi.');
    } finally {
      setLoading(false);
    }
  }, [childId, search]);

  useEffect(() => {
    void muat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [childId]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const anak = anakData;
  const profilLengkap = Boolean(
    anak && anak.alergi && anak.alergi.trim() && anak.preferensi && anak.preferensi.trim() && anak.anggaranHarian !== null,
  );

  async function generate(idRekomendasi?: string) {
    if (!anak) return;
    setGalatSusun('');
    setGalatSimpan('');
    setMenyusun(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await rekomendasiApi.generate(anak.id, idRekomendasi, ctrl.signal);
      setRekomendasi(res);
      setIsi(res.isi);
      setPesanKader(res.pesanKader ?? '');
      const list = await rekomendasiApi.daftarAnak(anak.id);
      setDaftar(list.data);
      setSearch({ rekomendasi: res.id }, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 0 && err.message === 'Dibatalkan') {
        // dibatalkan pengguna: kembali ke form
      } else {
        setGalatSusun(err instanceof Error ? err.message : 'Rekomendasi gagal disusun.');
      }
    } finally {
      abortRef.current = null;
      setMenyusun(false);
    }
  }

  function batalkanSusun() {
    abortRef.current?.abort();
  }

  async function simpanDraf() {
    if (!rekomendasi) return;
    setGalatSimpan('');
    if (isi.trim().length < 20) {
      setGalatSimpan('Isi rekomendasi minimal 20 karakter.');
      return;
    }
    setProses('simpan');
    try {
      const res = await rekomendasiApi.ubah(rekomendasi.id, {
        isi: isi.trim(),
        pesanKader: pesanKader.trim() || undefined,
      });
      setRekomendasi(res);
      setDaftar((prev) => prev.map((r) => (r.id === res.id ? res : r)));
      setGalatSimpan('');
    } catch (err) {
      setGalatSimpan(err instanceof ApiError ? err.message : 'Gagal menyimpan draf.');
    } finally {
      setProses('');
    }
  }

  async function kirim() {
    if (!rekomendasi) return;
    setGalatSimpan('');
    if (isi.trim().length < 20) {
      setGalatSimpan('Isi rekomendasi minimal 20 karakter.');
      return;
    }
    if (rekomendasi.menu.length === 0) {
      setGalatSimpan('Menu harian minimal 1 menu sebelum dikirim.');
      return;
    }
    setProses('kirim');
    try {
      // Pastikan perubahan terbaru tersimpan dulu (hanya jika status masih draf/ditolak).
      if (rekomendasi.status === 'draf' || rekomendasi.status === 'ditolak') {
        await rekomendasiApi.ubah(rekomendasi.id, { isi: isi.trim(), pesanKader: pesanKader.trim() || undefined });
      }
      const res = await rekomendasiApi.kirim(rekomendasi.id);
      setRekomendasi(res);
      setDaftar((prev) => prev.map((r) => (r.id === res.id ? res : r)));
    } catch (err) {
      setGalatSimpan(err instanceof ApiError ? err.message : 'Gagal mengirim rekomendasi.');
    } finally {
      setProses('');
    }
  }

  const bisaDiedit = rekomendasi && (rekomendasi.status === 'draf' || rekomendasi.status === 'ditolak');
  const menuUrut = useMemo(() => {
    if (!rekomendasi) return [];
    const urutan: Record<string, number> = { pagi: 1, siang: 2, malam: 3, camilan: 4 };
    return [...rekomendasi.menu].sort((a, b) => (urutan[a.waktuMakan ?? ''] ?? 9) - (urutan[b.waktuMakan ?? ''] ?? 9));
  }, [rekomendasi]);

  if (loading && !anakData) {
    return (
      <AppLayout title="Rekomendasi Gizi" roleLabel="Kader Posyandu" nav={kaderNav} userName={user?.nama} back={`/kader/hasil/${childId}`}>
        <div className="stack">
          <Skeleton height={100} />
          <Skeleton height={260} />
        </div>
      </AppLayout>
    );
  }

  if (error || !anak) {
    return (
      <AppLayout title="Rekomendasi Gizi" roleLabel="Kader Posyandu" nav={kaderNav} userName={user?.nama} back={`/kader/hasil/${childId}`}>
        <div className="callout callout--danger" role="alert">
          <span className="callout__icon" aria-hidden="true">!</span>
          <span>{error || 'Data anak tidak ditemukan.'}</span>
        </div>
      </AppLayout>
    );
  }

  if (menyusun) {
    return (
      <AppLayout title="Rekomendasi Gizi" roleLabel="Kader Posyandu" nav={kaderNav} userName={user?.nama} back={`/kader/hasil/${childId}`}>
        <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 40 }}>
          <span className="avatar" aria-hidden="true">{anak.inisial}</span>
          <div>
            <h2 className="h2">Menyusun draf rekomendasi…</h2>
            <p className="sub">{anak.nama} · {anak.umur}</p>
          </div>
          <p className="sub" style={{ maxWidth: 420 }}>
            Mesin gizi Nuids (DeepSeek-V3 bila dikonfigurasi, atau penyusun lokal) sedang memilih menu bebas
            alergen sesuai anggaran. Proses dapat memakan waktu hingga 5 menit.
          </p>
          <div>
            <Button variant="secondary" onClick={batalkanSusun}>Batalkan</Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (galatSusun) {
    return (
      <AppLayout title="Rekomendasi Gizi" roleLabel="Kader Posyandu" nav={kaderNav} userName={user?.nama} back={`/kader/hasil/${childId}`}>
        <div className="card stack" style={{ maxWidth: 520, marginInline: 'auto' }}>
          <div className="row">
            <TriangleAlert size={24} aria-hidden="true" color="var(--danger-fg)" />
            <h2 className="h2">Rekomendasi gagal disusun</h2>
          </div>
          <p className="sub">{galatSusun}</p>
          <p className="sub">Draf tidak disimpan. Silakan coba lagi atau kembali ke hasil pertumbuhan.</p>
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <Button onClick={() => void generate()} loading={menyusun}>
              <RefreshCw size={16} aria-hidden="true" /> Coba lagi
            </Button>
            <Button variant="secondary" onClick={() => navigate(`/kader/hasil/${anak.id}`)}>
              Kembali ke hasil pertumbuhan
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Rekomendasi Gizi"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back={`/kader/hasil/${anak.id}`}
    >
      <div className="stack">
        <div className="card stack" style={{ gap: 10 }}>
          <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
            <span className="avatar" aria-hidden="true">{anak.inisial}</span>
            <div className="grow">
              <h2 className="h2">{anak.nama}</h2>
              <p className="sub">{anak.umur} · {anak.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
            </div>
            {rekomendasi ? (
              <StatusBadge label={labelStatusRekomendasi(rekomendasi.status)} status={statusRekomendasiKeBadge(rekomendasi.status)} size="sm" />
            ) : null}
          </div>
          <hr className="divider" />
          <div className="row" style={{ flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p className="sub">Status gizi</p>
              <p className="body-sm" style={{ fontWeight: 600 }}>
                {anakData && anakData.kunjungan.length > 0
                  ? (() => {
                      const k = anakData.kunjungan[anakData.kunjungan.length - 1];
                      return `${k.alertLabel} · BB ${k.beratKg} kg · TB ${k.tinggiCm} cm`;
                    })()
                  : 'Belum ada kunjungan'}
              </p>
            </div>
            <div>
              <p className="sub">Alergi</p>
              <p className="body-sm" style={{ fontWeight: 600 }}>{anak.alergi ?? 'Belum diisi'}</p>
            </div>
            <div>
              <p className="sub">Preferensi</p>
              <p className="body-sm" style={{ fontWeight: 600 }}>{anak.preferensi ?? 'Belum diisi'}</p>
            </div>
            <div>
              <p className="sub">Anggaran harian</p>
              <p className="body-sm" style={{ fontWeight: 600 }}>{formatRupiah(anak.anggaranHarian)}</p>
            </div>
          </div>
          {!profilLengkap ? (
            <div className="callout callout--warn">
              <span className="callout__icon" aria-hidden="true">!</span>
              <span>
                Profil anak belum lengkap (alergi, preferensi, anggaran harian).{' '}
                <Link className="link" to={`/kader/anak/${anak.id}`}>Lengkapi profil di detail anak</Link>.
              </span>
            </div>
          ) : (
            <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
              <Button
                onClick={() => void generate(rekomendasi && bisaDiedit ? rekomendasi.id : undefined)}
                disabled={!profilLengkap}
              >
                <Sparkles size={16} aria-hidden="true" /> {rekomendasi ? 'Susun ulang rekomendasi' : 'Buat rekomendasi'}
              </Button>
              {daftar.length > 1 ? (
                <select
                  aria-label="Pilih rekomendasi"
                  className="btn btn--secondary"
                  value={rekomendasi?.id ?? ''}
                  onChange={(e) => {
                    const pilih = daftar.find((r) => r.id === e.target.value);
                    if (pilih) {
                      setRekomendasi(pilih);
                      setIsi(pilih.isi);
                      setPesanKader(pilih.pesanKader ?? '');
                      setGalatSimpan('');
                      setSearch({ rekomendasi: pilih.id }, { replace: true });
                    }
                  }}
                >
                  {daftar.map((r) => (
                    <option key={r.id} value={r.id}>
                      {labelStatusRekomendasi(r.status)} · {formatTanggalJam(r.dibuatPada)}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          )}
        </div>

        {!rekomendasi ? (
          <div className="card stack" style={{ alignItems: 'center', textAlign: 'center', padding: 32 }}>
            <Sparkles size={28} aria-hidden="true" color="var(--text-muted)" />
            <h2 className="h3">Belum ada rekomendasi gizi</h2>
            <p className="sub" style={{ maxWidth: 420 }}>
              Susun draf rekomendasi dan menu harian bebas alergen sesuai anggaran anak, lalu kirim ke Konsulen
              untuk validasi.
            </p>
            <Button onClick={() => void generate()} disabled={!profilLengkap}>
              Buat rekomendasi
            </Button>
          </div>
        ) : (
          <>
            {rekomendasi.status === 'ditolak' && rekomendasi.alasanPenolakan ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>
                  <strong>Revisi dari Konsulen:</strong> {rekomendasi.alasanPenolakan}. Perbaiki isi lalu kirim
                  ulang untuk validasi.
                </span>
              </div>
            ) : null}
            {rekomendasi.status === 'menunggu_validasi' ? (
              <div className="callout callout--info">
                <span className="callout__icon" aria-hidden="true">i</span>
                <span>Rekomendasi menunggu validasi Konsulen. Anda masih dapat melihat isi dan menu, tetapi belum dapat mengubah.</span>
              </div>
            ) : null}
            {rekomendasi.status === 'terbit' ? (
              <div className="callout callout--ok">
                <span className="callout__icon" aria-hidden="true">✓</span>
                <span>
                  Rekomendasi terpublikasi{rekomendasi.validator ? ` oleh ${rekomendasi.validator}` : ''}
                  {rekomendasi.waktuValidasi ? ` pada ${formatTanggalJam(rekomendasi.waktuValidasi)}` : ''}. Wali dapat melihatnya.
                </span>
              </div>
            ) : null}

            <div className="grid-2">
              <section className="card stack">
                <div className="row row--between">
                  <h2 className="h3">Draf Rekomendasi Gizi</h2>
                  <StatusBadge label={labelStatusRekomendasi(rekomendasi.status)} status={statusRekomendasiKeBadge(rekomendasi.status)} size="sm" />
                </div>
                <Field label="Isi rekomendasi untuk wali" htmlFor="rek-isi" error={galatSimpan || undefined}>
                  <textarea
                    id="rek-isi"
                    rows={7}
                    value={isi}
                    onChange={(e) => setIsi(e.target.value)}
                    disabled={!bisaDiedit}
                    placeholder="Tuliskan saran gizi untuk anak…"
                  />
                </Field>
                <p className="sub">{rekomendasi.sangkalan}</p>
                <Field label="Pesan untuk orang tua (opsional)" htmlFor="rek-pesan">
                  <textarea
                    id="rek-pesan"
                    rows={2}
                    maxLength={300}
                    value={pesanKader}
                    onChange={(e) => setPesanKader(e.target.value)}
                    disabled={!bisaDiedit}
                    placeholder="Contoh: Beri telur dan sayur setiap hari, ya Bu."
                  />
                </Field>
                <p className="sub">
                  Sumber: {rekomendasi.sumber === 'lokal' ? 'Mock AI — penyusun lokal (mode demo)' : 'AI (DeepSeek-V3)'} · diperbarui {formatTanggalJam(rekomendasi.diperbaruiPada)}
                </p>
                {bisaDiedit ? (
                  <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                    <Button variant="secondary" onClick={() => void simpanDraf()} loading={proses === 'simpan'}>
                      Simpan draf
                    </Button>
                    <Button onClick={() => void kirim()} loading={proses === 'kirim'}>
                      <Send size={16} aria-hidden="true" /> Kirim untuk validasi
                    </Button>
                  </div>
                ) : null}
              </section>

              <section className="card stack">
                <div className="row row--between">
                  <h2 className="h3">Smart Meal Planner</h2>
                  <span className="pill" style={{ color: 'var(--ok-fg)' }}>
                    <CheckCircle2 size={14} aria-hidden="true" /> Bebas alergen
                  </span>
                </div>
                <p className="sub">
                  Menu 1 hari · estimasi <strong>{formatRupiah(rekomendasi.totalBiaya)}</strong> dari anggaran{' '}
                  {formatRupiah(rekomendasi.anggaranHarian)}
                </p>
                {rekomendasi.catatanKeterbatasan ? (
                  <div className="callout callout--warn">
                    <span className="callout__icon" aria-hidden="true">!</span>
                    <span>{rekomendasi.catatanKeterbatasan}</span>
                  </div>
                ) : null}
                {menuUrut.length === 0 ? (
                  <p className="sub">Belum ada menu.</p>
                ) : (
                  <ul className="list-clean">
                    {menuUrut.map((m) => (
                      <li key={m.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                        <div className="row row--between">
                          <span className="pill">{labelWaktuMakan(m.waktuMakan)}</span>
                          <span className="body-sm" style={{ fontWeight: 600 }}>{formatRupiah(m.totalBiaya)}</span>
                        </div>
                        <p className="body-sm" style={{ fontWeight: 600, marginTop: 6 }}>{m.nama}</p>
                        <p className="sub">{m.bahan.map((b) => b.nama).join(' · ')}</p>
                        {m.alasanGizi ? <p className="sub">{m.alasanGizi}</p> : null}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="sub">
                  Total estimasi: <strong>{formatRupiah(rekomendasi.totalBiaya)}</strong>
                </p>
              </section>
            </div>
          </>
        )}

        {anakData && anakData.kunjungan.length > 0 ? (
          <p className="sub" style={{ textAlign: 'center' }}>
            <Link className="link backlink" to={`/kader/hasil/${anak.id}`}>← Kembali ke hasil pertumbuhan</Link>
          </p>
        ) : null}
      </div>
    </AppLayout>
  );
}
