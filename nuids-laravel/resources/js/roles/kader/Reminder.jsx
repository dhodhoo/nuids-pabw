import { useState } from 'react';
import { useStored, jadwalAwal, penerima, addDays, today, tgl } from '../../lib';
import { useToast } from '../../components/ui';

export default function Reminder() {
  const [jadwal, setJadwal] = useStored('nuids.jadwal', jadwalAwal);
  const [form, setForm] = useState(jadwal);
  const [error, setError] = useState('');
  const [toast, show] = useToast();
  const ubah = (k, v) => setForm({ ...form, [k]: v });

  function simpan(e) {
    e.preventDefault();
    if (!form.tanggal || form.tanggal <= today()) return setError('Pilih tanggal setelah hari ini.');
    setError('');
    const diubah = form.tanggal !== jadwal.tanggal || form.jam !== jadwal.jam;
    setJadwal(form);
    show(diubah ? 'Jadwal disimpan. Pengingat lama dibatalkan dan dijadwalkan ulang.' : 'Jadwal disimpan');
  }
  return (
    <main className="wrap">
      <h1>Reminder kunjungan</h1>
      <p className="muted">Jadwal aktif: {tgl(jadwal.tanggal)}, {jadwal.jam} WIB di {jadwal.lokasi}</p>
      <form className="card" onSubmit={simpan} noValidate>
        <label>Tanggal Posyandu berikutnya
          <input type="date" value={form.tanggal} aria-invalid={!!error} onChange={(e) => ubah('tanggal', e.target.value)} />
        </label>
        {error && <p className="err" role="alert">{error}</p>}
        <label>Jam (WIB)<input type="time" required value={form.jam} onChange={(e) => ubah('jam', e.target.value)} /></label>
        <fieldset>
          <legend>Kanal pengingat</legend>
          <label className="check"><input type="checkbox" checked disabled /> Di dalam aplikasi (selalu aktif)</label>
          <label className="check"><input type="checkbox" checked={form.email} onChange={(e) => ubah('email', e.target.checked)} /> Email</label>
        </fieldset>
        <button className="btn primary">Simpan jadwal</button>
      </form>
      <section className="card">
        <h2>Waktu kirim</h2>
        <p>H-3: {tgl(addDays(jadwal.tanggal, -3))}<br />H-0: {tgl(jadwal.tanggal)}</p>
        <p className="muted">H-0 tidak dikirim jika anak sudah tercatat berkunjung.</p>
      </section>
      <section className="card">
        <h2>Penerima ({penerima.length})</h2>
        <ul className="list">{penerima.map((p) => (
          <li key={p.anak}><b>{p.anak}</b> ({p.wali})<br />
            <span className="muted">{jadwal.email && p.email ? `Aplikasi dan ${p.email}` : 'Aplikasi saja'}</span></li>
        ))}</ul>
      </section>
      {toast}
    </main>
  );
}
