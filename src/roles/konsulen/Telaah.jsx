import { useState } from 'react';
import { useStored, today, tgl } from '../../lib';
import { Badge, Dialog, useToast } from '../../components/ui';
import GrowthChart from './GrowthChart';

const riwayat = [
  { umur: 12, bb: 8.4, tb: 70.5, z: -2.2, alert: false, saran: 'Tambah protein hewani tiap makan.' },
  { umur: 14, bb: 8.7, tb: 72.3, z: -2.3, alert: false, saran: 'Tambah selingan padat energi.' },
  { umur: 16, bb: 8.8, tb: 73.8, z: -2.4, alert: true, saran: 'Pantau asupan harian.' },
  { umur: 18, bb: 8.8, tb: 75.0, z: -2.6, alert: true, saran: 'Ajukan telaah konsulen.' },
];
const awal = { status: 'Dalam Telaah', catatan: [], verifikasi: null, log: [] };

export default function Telaah() {
  const [kasus, setKasus] = useStored('nuids.kasus', awal);
  const [teks, setTeks] = useState('');
  const [minta, setMinta] = useState('');
  const [tanya, setTanya] = useState(null);
  const [toast, show] = useToast();
  const aktif = kasus.status === 'Dalam Telaah';

  // Status, data, dan jejak audit diubah sekaligus, meniru satu transaksi.
  function catat(aksi, ubah) {
    const jejak = { aksi, oleh: 'Konsulen (contoh)', waktu: new Date().toLocaleString('id-ID') };
    setKasus({ ...kasus, ...ubah, log: [jejak, ...kasus.log] });
    show(aksi);
  }
  const janggal = (i, k) => i > 0 && riwayat[i][k] <= riwayat[i - 1][k];

  return (
    <div className="konsulen">
      <aside>
        <h2>Antrean telaah</h2>
        <div className="card baru"><b>Raka, 18 bulan</b><br />Wali: Ibu Sari<br /><Badge tone="info">{kasus.status}</Badge></div>
      </aside>
      <main>
        <h1>Raka, laki-laki, 18 bulan</h1>
        <div className="row start"><Badge tone="warn">Pendek (TB/U)</Badge><Badge tone="danger">Growth Alert</Badge></div>
        <p>Catatan kader: nafsu makan turun dua minggu terakhir.</p>
        <section className="card"><h2>Grafik pertumbuhan</h2><GrowthChart data={riwayat} /></section>
        <section className="card scroll">
          <h2>Hasil ukur dan riwayat</h2>
          <table>
            <thead><tr><th>Umur</th><th>BB (kg)</th><th>TB (cm)</th><th>Z TB/U</th><th>Alert</th><th>Saran sebelumnya</th></tr></thead>
            <tbody>{riwayat.map((r, i) => (
              <tr key={r.umur}>
                <td>{r.umur} bln</td>
                {['bb', 'tb'].map((k) => <td key={k} className={janggal(i, k) ? 'flag' : ''}>{r[k]}{janggal(i, k) && ' ! tidak naik'}</td>)}
                <td>{r.z}</td><td>{r.alert ? 'Ya' : 'Tidak'}</td><td>{r.saran}</td>
              </tr>
            ))}</tbody>
          </table>
        </section>
        <section className="card">
          <h2>Catatan telaah</h2>
          <label>Hasil telaah<textarea rows="3" value={teks} disabled={!aktif} onChange={(e) => setTeks(e.target.value)} /></label>
          <button className="btn" disabled={!aktif || !teks.trim()} onClick={() => { catat('Catatan disimpan', { catatan: [{ teks: teks.trim(), tanggal: today() }, ...kasus.catatan] }); setTeks(''); }}>Simpan catatan</button>
          {kasus.catatan.map((c, i) => <p key={i}>{c.teks}<br /><span className="muted">Konsulen (contoh), {tgl(c.tanggal)}</span></p>)}
          <label>Data tambahan yang dibutuhkan<input value={minta} disabled={!aktif} onChange={(e) => setMinta(e.target.value)} placeholder="Contoh: riwayat sakit 1 bulan terakhir" /></label>
          <button className="btn" disabled={!aktif || !minta.trim()} onClick={() => { catat(`Data tambahan diminta ke kader: ${minta.trim()}`, { status: 'Menunggu Data' }); setMinta(''); }}>Minta data</button>
        </section>
        <section className="card">
          <h2>Verifikasi hasil ukur</h2>
          {kasus.verifikasi && <Badge tone={kasus.verifikasi === 'Valid' ? 'ok' : 'warn'}>{kasus.verifikasi}</Badge>}
          <div className="row start">
            <button className="btn primary" disabled={!aktif} onClick={() => setTanya({ judul: 'Tandai hasil ukur valid?', aksi: 'Tandai valid', status: 'Siap Diputuskan', verifikasi: 'Valid' })}>Tandai valid</button>
            <button className="btn danger-btn" disabled={!aktif} onClick={() => setTanya({ judul: 'Minta ukur ulang?', aksi: 'Perlu ukur ulang', status: 'Menunggu Ukur Ulang', verifikasi: 'Perlu ukur ulang' })}>Perlu ukur ulang</button>
          </div>
          {kasus.status.startsWith('Menunggu') && (
            <button className="btn" onClick={() => catat('Simulasi: kader sudah melengkapi', { status: 'Dalam Telaah', verifikasi: null })}>Simulasikan balasan kader</button>
          )}
        </section>
        <section className="card">
          <h2>Jejak audit</h2>
          {kasus.log.length === 0 ? <p className="muted">Belum ada tindakan.</p> :
            <ul className="list">{kasus.log.map((l, i) => <li key={i}>{l.aksi}<br /><span className="muted">{l.oleh}, {l.waktu}</span></li>)}</ul>}
          <button className="btn" onClick={() => setKasus(awal)}>Ulangi demo</button>
        </section>
      </main>
      {tanya && (
        <Dialog title={tanya.judul} action={tanya.aksi} onClose={() => setTanya(null)}
          onConfirm={() => catat(`Hasil ukur: ${tanya.verifikasi}`, { status: tanya.status, verifikasi: tanya.verifikasi })}>
          <p>BB 8,8 kg (tidak naik) dan TB 75 cm pada umur 18 bulan.</p>
        </Dialog>
      )}
      {toast}
    </div>
  );
}
