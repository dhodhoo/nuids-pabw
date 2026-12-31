// Helper format tanggal/angka/status bersama untuk semua modul.

export function keDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [tahun, bulan, hari] = iso.split('-').map(Number);
    return new Date(Date.UTC(tahun, bulan - 1, hari, 12));
  }
  let aman = iso.includes('T') ? iso : iso.replace(' ', 'T');
  aman = aman.replace(/([+-]\d{2})$/, '$1:00');
  const date = new Date(aman);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatTanggalPanjang(iso: string | null | undefined): string {
  if (!iso) return '-';
  const date = keDate(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTanggalJam(iso: string | null | undefined): string {
  if (!iso) return '-';
  const date = keDate(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatTanggalIso(iso: string | null | undefined): string {
  if (!iso) return '-';
  const date = keDate(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatBulan(periode: string): string {
  const [tahun, bulan] = periode.split('-').map(Number);
  if (!tahun || !bulan) return periode;
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(
    new Date(Date.UTC(tahun, bulan - 1, 15)),
  );
}

export function formatRupiah(nilai: number | null | undefined): string {
  if (nilai === null || nilai === undefined) return '-';
  return 'Rp ' + nilai.toLocaleString('id-ID');
}

export function formatKg(nilai: number): string {
  return nilai.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' kg';
}

export function formatCm(nilai: number): string {
  return nilai.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' cm';
}

export function formatZ(z: number): string {
  const teks = z.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (z > 0 ? '+' : '') + teks + ' SD';
}

export function maskNik(nik: string): string {
  if (!nik || nik.length < 8) return nik;
  return `${nik.slice(0, 4)} •••• •••• ${nik.slice(-4)}`;
}

export function alertKeStatus(alert: string | null | undefined): 'ok' | 'warn' | 'danger' {
  if (alert === 'konsultasi') return 'danger';
  if (alert === 'pemantauan') return 'warn';
  return 'ok';
}

export function alertLabel(alert: string | null | undefined): string {
  if (alert === 'konsultasi') return 'Perlu Konsultasi';
  if (alert === 'pemantauan') return 'Perlu Pemantauan';
  return 'Aman';
}

export function statusKasusKeBadge(status: string): 'ok' | 'warn' | 'danger' | 'info' {
  if (status === 'menunggu_telaah') return 'warn';
  if (status === 'dalam_telaah' || status === 'siap_diputuskan') return 'info';
  if (status === 'menunggu_data' || status === 'menunggu_ukur_ulang') return 'warn';
  if (status === 'selesai') return 'ok';
  return 'danger';
}

export function statusAnakKeBadge(status: string | null | undefined): 'ok' | 'warn' | 'danger' | 'info' {
  if (status === 'aktif') return 'ok';
  if (status === 'menunggu_consent' || status === 'menunggu_profil') return 'warn';
  return 'danger';
}

export function labelStatusAnak(status: string | null | undefined): string {
  if (status === 'aktif') return 'Aktif';
  if (status === 'menunggu_consent') return 'Menunggu Consent';
  if (status === 'menunggu_profil') return 'Menunggu Profil';
  if (status === 'ditangguhkan') return 'Ditangguhkan';
  return status ?? '-';
}

export function statusConsentKeBadge(status: string | null | undefined): 'ok' | 'warn' | 'danger' | 'info' {
  if (status === 'aktif') return 'ok';
  if (status === 'menunggu') return 'warn';
  if (status === 'dicabut' || status === 'diajukan_hapus') return 'danger';
  return 'info';
}

export function labelStatusConsent(status: string | null | undefined): string {
  if (status === 'aktif') return 'Aktif';
  if (status === 'menunggu') return 'Menunggu';
  if (status === 'dicabut') return 'Dicabut';
  if (status === 'diajukan_hapus') return 'Diajukan Hapus';
  return status ?? '-';
}

export function statusRekomendasiKeBadge(status: string | null | undefined): 'ok' | 'warn' | 'danger' | 'info' {
  if (status === 'terbit') return 'ok';
  if (status === 'menunggu_validasi') return 'warn';
  if (status === 'ditolak') return 'danger';
  return 'info';
}

export function labelStatusRekomendasi(status: string | null | undefined): string {
  if (status === 'draf') return 'Draf';
  if (status === 'menunggu_validasi') return 'Menunggu Validasi';
  if (status === 'terbit') return 'Terpublikasi';
  if (status === 'ditolak') return 'Ditolak';
  return status ?? '-';
}

export function labelWaktuMakan(waktu: string | null | undefined): string {
  if (waktu === 'pagi') return 'Pagi';
  if (waktu === 'siang') return 'Siang';
  if (waktu === 'malam') return 'Malam';
  if (waktu === 'camilan') return 'Camilan';
  return waktu ?? 'Menu';
}

export function labelKondisi(kondisi: string | null | undefined): string {
  if (kondisi === 'sehat') return 'Sehat';
  if (kondisi === 'batuk-pilek') return 'Batuk / pilek';
  if (kondisi === 'demam') return 'Demam';
  return '-';
}

export function labelCaraUkur(cara: string): string {
  return cara === 'berdiri' ? 'Berdiri' : 'Telentang';
}

// Tanggal hari ini di Jakarta dalam format YYYY-MM-DD (untuk input type=date).
export function hariIniIso(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function inisialNama(nama: string): string {
  return nama
    .split(/\s+/)
    .slice(0, 2)
    .map((k) => k.charAt(0).toUpperCase())
    .join('');
}
