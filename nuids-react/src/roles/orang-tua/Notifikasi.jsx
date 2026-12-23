import { useState } from 'react';
import { useStored, jadwalAwal, addDays, tgl } from '../../lib';
import { Badge, Dialog } from '../../components/ui';

export default function Notifikasi() {
  const [jadwal] = useStored('nuids.jadwal', jadwalAwal);
  const [dibaca, setDibaca] = useStored('nuids.dibaca', []);
  const [buka, setBuka] = useState(null);
  const [hadir, setHadir] = useState(false);
  const [hariH, setHariH] = useState(false);
  const [gagal, setGagal] = useState(false);

  // Kunci memuat tanggal, jadi jadwal baru tampil sebagai belum dibaca.
  const items = [
    { id: `h3-${jadwal.tanggal}`, judul: '3 hari lagi Posyandu', kirim: addDays(jadwal.tanggal, -3) },
    ...(hariH && !hadir ? [{ id: `h0-${jadwal.tanggal}`, judul: 'Hari ini Posyandu', kirim: jadwal.tanggal }] : []),
  ].reverse();

  return (
    <main className="wrap">
      <h1>Notifikasi</h1>
      {items.map((n) => {
        const baru = !dibaca.includes(n.id);
        return (
          <button key={n.id} className={`card notif ${baru ? 'baru' : ''}`} onClick={() => { setBuka(n); if (baru) setDibaca([...dibaca, n.id]); }}>
            <h3>{n.judul}</h3>
            <span>Ajak Raka ke {jadwal.lokasi}, {tgl(jadwal.tanggal)} pukul {jadwal.jam} WIB.</span>
            <span className="muted">{tgl(n.kirim)} · {baru ? 'Belum dibaca' : 'Sudah dibaca'}</span>
            {jadwal.email && gagal && <Badge tone="warn">Email gagal terkirim, pesan tetap ada di sini</Badge>}
          </button>
        );
      })}
      <fieldset className="card demo">
        <legend>Simulasi (hapus saat backend siap)</legend>
        <label className="check"><input type="checkbox" checked={hariH} onChange={(e) => setHariH(e.target.checked)} /> Sekarang hari H</label>
        <label className="check"><input type="checkbox" checked={hadir} onChange={(e) => setHadir(e.target.checked)} /> Raka sudah tercatat berkunjung</label>
        <label className="check"><input type="checkbox" checked={gagal} onChange={(e) => setGagal(e.target.checked)} /> Email gagal</label>
      </fieldset>
      {buka && (
        <Dialog title="Detail jadwal" onClose={() => setBuka(null)}>
          <p>{tgl(jadwal.tanggal)}<br />{jadwal.jam} WIB<br />{jadwal.lokasi}</p>
          <p>Bawa Buku KIA dan datang bersama anak.</p>
        </Dialog>
      )}
    </main>
  );
}
