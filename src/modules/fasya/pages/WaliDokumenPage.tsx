import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, Printer } from 'lucide-react';
import { AppLayout, Button, Skeleton, StatusBadge } from '../../../components';
import { useAuth } from '../../../core/auth';
import { waliApi } from '../../../core/endpoints';
import { waliNav } from '../../../core/navigation';
import {
  formatCm,
  formatKg,
  formatTanggalJam,
  formatTanggalPanjang,
  maskNik,
} from '../../../core/format';
import type { DetailKasus } from '../../../core/types';
import { ridhoApi } from '../../ridho/api';

// SD-08 / UC-13 — Dokumen rujukan digital untuk Wali (unduh PDF / cetak).
export function WaliDokumenPage() {
  const { kasusId = '' } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState<DetailKasus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mengunduh, setMengunduh] = useState(false);
  const [galatUnduh, setGalatUnduh] = useState('');

  const muat = useCallback(async () => {
    if (!kasusId) return;
    setLoading(true);
    setError('');
    try {
      setData(await ridhoApi.detailKasus(kasusId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat dokumen rujukan.');
    } finally {
      setLoading(false);
    }
  }, [kasusId]);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function unduh() {
    if (!kasusId) return;
    setMengunduh(true);
    setGalatUnduh('');
    try {
      await waliApi.unduhDokumen(kasusId);
    } catch (err) {
      setGalatUnduh(err instanceof Error ? err.message : 'Gagal mengunduh dokumen.');
    } finally {
      setMengunduh(false);
    }
  }

  const keputusan = data?.keputusan ?? null;
  const dok = keputusan?.dokumen ?? null;
  const anak = data?.anak;
  const hasil = data?.hasil;
  const kunjungan = data?.kunjungan;

  return (
    <AppLayout
      title="Dokumen rujukan"
      roleLabel="Orang Tua/Wali"
      nav={waliNav}
      userName={user?.nama ?? 'Wali'}
      userMeta="Orang Tua/Wali"
      back={`/wali/saran?anak=${anak?.id ?? ''}`}
    >
      <div className="stack column-narrow">
        {loading ? (
          <Skeleton height={280} />
        ) : error || !data ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error || 'Data kasus tidak ditemukan.'}</span>
          </div>
        ) : !keputusan ? (
          <div className="card stack">
            <h2 className="h2">Dokumen rujukan belum tersedia</h2>
            <p className="sub">Konsulen belum menetapkan keputusan untuk kasus {data.kasus.kode}.</p>
          </div>
        ) : (
          <>
            <section className="card stack no-print">
              <div className="row row--between">
                <h2 className="h2">Keputusan Konsulen</h2>
                <StatusBadge
                  label={keputusan.jenis === 'rujuk_dsa' ? 'Rujuk DSA' : 'Tangani di Posyandu'}
                  status={keputusan.jenis === 'rujuk_dsa' ? 'danger' : 'info'}
                  size="sm"
                />
              </div>
              <p className="body-sm">{keputusan.alasan}</p>
              {keputusan.instruksi ? <p className="body-sm">{keputusan.instruksi}</p> : null}
              <p className="sub">
                {keputusan.konsulen.nama ?? 'Konsulen'}
                {keputusan.konsulen.nomorSip ? ` · ${keputusan.konsulen.nomorSip}` : ''} · {formatTanggalJam(keputusan.waktu)}
              </p>
            </section>

            <article className="card stack print-area">
              <div>
                <h2 className="h2" style={{ letterSpacing: '0.04em' }}>RUJUKAN DOKTER SPESIALIS ANAK</h2>
                <p className="sub">
                  {data.anak.posyandu}
                  {dok ? ` · Nomor ${dok.nomor} · Tanggal ${formatTanggalPanjang(dok.tanggal)}` : ''}
                </p>
              </div>
              <hr className="divider" />
              <div className="grid2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                <div className="stack" style={{ gap: 6 }}>
                  <h3 className="h3">Identitas anak</h3>
                  <div className="row row--between"><span className="sub">Nama</span><span>{anak?.nama}</span></div>
                  <div className="row row--between"><span className="sub">Umur</span><span>{anak?.umur}</span></div>
                  <div className="row row--between"><span className="sub">Jenis kelamin</span><span>{anak?.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</span></div>
                  <div className="row row--between"><span className="sub">NIK</span><span>{anak ? maskNik(anak.nik) : '-'}</span></div>
                  <div className="row row--between"><span className="sub">Wali</span><span>{anak?.namaWali ?? '-'}</span></div>
                </div>
                <div className="stack" style={{ gap: 6 }}>
                  <h3 className="h3">Hasil ukur terakhir</h3>
                  <div className="row row--between"><span className="sub">Tanggal ukur</span><span>{formatTanggalPanjang(kunjungan?.tanggalUkur)}</span></div>
                  <div className="row row--between"><span className="sub">Berat badan</span><span>{kunjungan ? formatKg(kunjungan.beratKg) : '-'}</span></div>
                  <div className="row row--between"><span className="sub">Tinggi badan</span><span>{kunjungan ? formatCm(kunjungan.tinggiCm) : '-'}</span></div>
                  {hasil?.indeks.map((ix) => (
                    <div key={ix.kunci} className="row row--between">
                      <span className="sub">{ix.label}</span>
                      <span>{ix.zTeks} · {ix.label === 'TB/U' ? ix.kategori : ix.kategori}</span>
                    </div>
                  ))}
                  <div className="row row--between">
                    <span className="sub">Growth Alert</span>
                    <StatusBadge
                      label={hasil?.alertLabel ?? '-'}
                      status={hasil?.alert === 'konsultasi' ? 'danger' : hasil?.alert === 'pemantauan' ? 'warn' : 'ok'}
                      size="sm"
                    />
                  </div>
                </div>
              </div>
              <hr className="divider" />
              <div className="stack" style={{ gap: 6 }}>
                <h3 className="h3">Keputusan &amp; tindak lanjut</h3>
                <p className="body-sm"><strong>Keputusan:</strong> {keputusan.jenisLabel}</p>
                <p className="body-sm"><strong>Alasan:</strong> {keputusan.alasan}</p>
                {keputusan.instruksi ? <p className="body-sm"><strong>Instruksi:</strong> {keputusan.instruksi}</p> : null}
                {dok ? <p className="body-sm"><strong>Tujuan rujukan:</strong> {dok.tujuan}</p> : null}
              </div>
              <hr className="divider" />
              <div className="row row--between" style={{ alignItems: 'flex-end' }}>
                <p className="sub" style={{ maxWidth: 360 }}>
                  Dokumen bersifat informatif dan bukan diagnosis. Harap dibawa ke fasilitas kesehatan tujuan.
                </p>
                <div style={{ textAlign: 'right' }}>
                  <p className="body-sm">
                    {dok ? formatTanggalPanjang(dok.tanggal) : formatTanggalPanjang(keputusan.waktu)}
                  </p>
                  <p className="body-sm" style={{ fontWeight: 600 }}>{keputusan.konsulen.nama ?? 'Konsulen'}</p>
                  <p className="sub">{keputusan.konsulen.nomorSip ?? 'SIP -'}</p>
                </div>
              </div>
            </article>

            <div className="row no-print" style={{ flexWrap: 'wrap', gap: 8 }}>
              <Button onClick={() => void unduh()} loading={mengunduh} loadingLabel="Mengunduh…">
                <Download size={16} aria-hidden="true" /> Unduh dokumen (PDF)
              </Button>
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer size={16} aria-hidden="true" /> Cetak dokumen
              </Button>
            </div>
            {galatUnduh ? (
              <div className="callout callout--danger" role="alert">
                <span className="callout__icon" aria-hidden="true">!</span>
                <span>{galatUnduh}</span>
              </div>
            ) : null}
          </>
        )}
      </div>
    </AppLayout>
  );
}
