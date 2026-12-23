// Data contoh. Ganti dengan panggilan API saat backend siap.
import { useEffect, useState } from 'react';

export function useStored(key, initial) {
  const [value, set] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, set];
}
// Tanggal "YYYY-MM-DD" dihitung di UTC agar tidak bergeser karena zona waktu.
export const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
export const tgl = (d) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const jadwalAwal = { tanggal: addDays(today(), 14), jam: '08:00', lokasi: 'Posyandu Melati', email: true };
export const penerima = [
  { anak: 'Raka', wali: 'Ibu Sari', email: 'sari@contoh.id' },
  { anak: 'Nadia', wali: 'Ibu Dewi', email: 'dewi@contoh.id' },
  { anak: 'Bima', wali: 'Pak Anton', email: null },
];
