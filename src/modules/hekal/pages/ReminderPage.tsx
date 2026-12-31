import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CalendarClock, CheckCircle2 } from 'lucide-react';
import { AppLayout, Button, Field, Skeleton } from '../../../components';
import { useAuth } from '../../../core/auth';
import { ApiError } from '../../../core/api';
import { reminderApi } from '../../../core/endpoints';
import { kaderNav } from '../../../core/navigation';
import { formatTanggalPanjang, formatTanggalIso, hariIniIso } from '../../../core/format';
import type { ReminderResponse } from '../../../core/types';

// SD-05 / UC-07 / UC-09 — Kader mengatur jadwal Posyandu + pengingat H-3/H-0.
export function ReminderPage() {
  const { user } = useAuth();
  const [data, setData] = useState<ReminderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [jam, setJam] = useState('08:00');
  const [kanalEmail, setKanalEmail] = useState(false);
  const [simpan, setSimpan] = useState(false);
  const [galatSimpan, setGalatSimpan] = useState('');
  const [tersimpan, setTersimpan] = useState(false);

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await reminderApi.ambil();
      setData(res);
      if (res.reminder) {
        setTanggal(res.reminder.tanggalPosyandu);
        setJam(res.reminder.jam);
        setKanalEmail(res.reminder.kanalEmail);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat reminder.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  const hariIni = hariIniIso();
  const reminder = data?.reminder ?? null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalatSimpan('');
    if (!tanggal) {
      setGalatSimpan('Tanggal Posyandu wajib diisi.');
      return;
    }
    if (tanggal < hariIni) {
      setGalatSimpan('Tanggal Posyandu tidak boleh sebelum hari ini.');
      return;
    }
    setSimpan(true);
    setTersimpan(false);
    try {
      const res = await reminderApi.simpan({ tanggalPosyandu: tanggal, jam: jam || undefined, kanalEmail });
      setData(res);
      setTersimpan(true);
    } catch (err) {
      setGalatSimpan(err instanceof ApiError ? err.message : 'Gagal menyimpan jadwal.');
    } finally {
      setSimpan(false);
    }
  }

  return (
    <AppLayout
      title="Reminder kunjungan"
      roleLabel="Kader Posyandu"
      nav={kaderNav}
      userName={user?.nama ?? 'Kader'}
      userMeta={user?.namaPosyandu ? `Kader · ${user.namaPosyandu}` : 'Kader'}
      back={false}
    >
      <div className="stack">
        <div>
          <h1 className="h1">Reminder kunjungan</h1>
          <p className="sub">Jadwal Posyandu bulan berikutnya · {data?.posyandu?.nama ?? user?.namaPosyandu ?? 'Posyandu'}</p>
        </div>

        {loading && !data ? (
          <Skeleton height={260} />
        ) : error ? (
          <div className="callout callout--danger" role="alert">
            <span className="callout__icon" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        ) : (
          <>
            {tersimpan && reminder ? (
              <div className="callout callout--ok" role="status">
                <span className="callout__icon" aria-hidden="true">✓</span>
                <span>
                  Jadwal Posyandu tersimpan. Pengingat H-3 dan H-0 dijadwalkan untuk {reminder.jumlahPenerima} wali.
                </span>
              </div>
            ) : null}

            <div className="grid-2">
              <form className="card stack" onSubmit={handleSubmit} noValidate>
                <div className="row">
                  <CalendarClock size={20} aria-hidden="true" color="var(--primary)" />
                  <h2 className="h3">Jadwal Posyandu</h2>
                </div>
                <div className="callout callout--info">
                  <span className="callout__icon" aria-hidden="true">i</span>
                  <span>
                    Pengingat dikirim otomatis <strong>H-3 pukul 08.00</strong> dan <strong>H-0 pukul 06.30</strong>{' '}
                    ke wali anak ber-consent aktif.
                  </span>
                </div>
                <Field label="Tanggal Posyandu" htmlFor="rem-tanggal">
                  <input
                    id="rem-tanggal"
                    type="date"
                    min={hariIni}
                    value={tanggal}
                    onChange={(e) => setTanggal(e.target.value)}
                  />
                </Field>
                <Field label="Jam" htmlFor="rem-jam">
                  <input id="rem-jam" type="time" value={jam} onChange={(e) => setJam(e.target.value)} />
                </Field>
                <fieldset className="stack" style={{ border: 0, padding: 0, gap: 8 }}>
                  <legend className="field__label">Kanal pengingat</legend>
                  <label className="row" style={{ gap: 8 }}>
                    <input type="checkbox" checked disabled />
                    <span className="body-sm">
                      Notifikasi dalam aplikasi{' '}
                      <span className="sub">(selalu aktif untuk Kader dan Orang Tua/Wali)</span>
                    </span>
                  </label>
                  <label className="row" style={{ gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={kanalEmail}
                      onChange={(e) => setKanalEmail(e.target.checked)}
                    />
                    <span className="body-sm">
                      Surel tambahan <span className="sub">(dikirim ke alamat surel yang terdaftar)</span>
                    </span>
                  </label>
                </fieldset>
                {galatSimpan ? (
                  <div className="callout callout--danger" role="alert">
                    <span className="callout__icon" aria-hidden="true">!</span>
                    <span>{galatSimpan}</span>
                  </div>
                ) : null}
                <Button type="submit" loading={simpan} loadingLabel="Menyimpan…">
                  Simpan jadwal
                </Button>
              </form>

              <section className="card stack">
                <div className="row row--between">
                  <h2 className="h3">Jadwal aktif</h2>
                  {reminder ? (
                    <span className="pill" style={{ color: 'var(--ok-fg)' }}>
                      <CheckCircle2 size={14} aria-hidden="true" /> Tersimpan
                    </span>
                  ) : null}
                </div>
                {!reminder ? (
                  <p className="sub">Belum ada jadwal Posyandu aktif.</p>
                ) : (
                  <>
                    <div className="stack" style={{ gap: 6 }}>
                      <div className="row row--between">
                        <span className="sub">Tanggal</span>
                        <span>{formatTanggalIso(reminder.tanggalPosyandu)}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">Jam</span>
                        <span>{reminder.jam}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">Kanal</span>
                        <span>Dalam aplikasi{reminder.kanalEmail ? ' + Surel' : ''}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">Pengingat H-3</span>
                        <span>{formatTanggalPanjang(reminder.h3.tanggal)} pukul {reminder.h3.jam}</span>
                      </div>
                      <div className="row row--between">
                        <span className="sub">Pengingat H-0</span>
                        <span>{formatTanggalPanjang(reminder.h0.tanggal)} pukul {reminder.h0.jam}</span>
                      </div>
                    </div>
                    <hr className="divider" />
                    <h3 className="h3">Daftar penerima reminder ({reminder.jumlahPenerima} wali)</h3>
                    {reminder.penerima.length === 0 ? (
                      <p className="sub">Belum ada wali dengan consent aktif.</p>
                    ) : (
                      <ul className="list-clean">
                        {reminder.penerima.map((p) => (
                          <li key={p.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                            <p className="body-sm" style={{ fontWeight: 600 }}>{p.nama}</p>
                            <p className="sub">{p.email}{p.kontak ? ` · ${p.kontak}` : ''} · {p.namaAnak}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
