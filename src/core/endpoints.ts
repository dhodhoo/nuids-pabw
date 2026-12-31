import { api, apiBlob, unduhBlob } from './api';
import type {
  AnakDetailResponse,
  AntreanKonsulenResponse,
  AntreanValidasiResponse,
  DataConsent,
  DetailKasus,
  HasilPertumbuhan,
  KonsulenAnakResponse,
  LaporanKonsulen,
  Rekomendasi,
  ReminderResponse,
  SimpanKunjunganResult,
  TambahAnakResult,
  TambahWaliResult,
  WaliAkunRingkas,
  WaliDashboard,
} from './types';

// Kumpulan endpoint backend untuk fitur di luar modul Ridho (SD-01/02/04/05/07/08/09).

export const anakApi = {
  daftar: (q?: string) => api<{ data: import('./types').ItemAntrean[] }>(`/anak${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  detail: (id: string) => api<AnakDetailResponse>(`/anak/${id}`),
  tambah: (payload: {
    nama: string;
    nik: string;
    tanggalLahir: string;
    jenisKelamin: 'L' | 'P';
    namaIbu?: string;
    wali: { idWali: string };
  }) => api<TambahAnakResult>('/anak', { method: 'POST', body: payload }),
  ubah: (
    id: string,
    payload: {
      nama?: string;
      nik?: string;
      tanggalLahir?: string;
      jenisKelamin?: 'L' | 'P';
      namaIbu?: string;
      alergi?: string;
      preferensi?: string;
      anggaranHarian?: number;
      waliId?: string;
    },
  ) => api<{ anak: import('./types').AnakDetail; consent: DataConsent | null; riwayatConsent: DataConsent[] }>(`/anak/${id}`, { method: 'PATCH', body: payload }),
  consent: (id: string) =>
    api<{
      consent: DataConsent | null;
      riwayat: DataConsent[];
      katalog: import('./types').LingkupConsent[];
      rincian: import('./types').RincianConsent[];
    }>(`/anak/${id}/consent`),
  prosesHapus: (id: string) => api<{ ok: boolean }>(`/kader/anak/${id}/proses-hapus`, { method: 'POST' }),
  detailKader: (id: string) =>
    api<{
      anak: import('./types').AnakDetail;
      kunjungan: import('./types').RiwayatKunjungan[];
      kunjunganTerakhir: import('./types').RiwayatKunjungan | null;
      eskalasi: import('./types').KasusAktif | null;
      grafik: import('./types').GrafikBbu;
    }>(`/kader/anak/${id}`),
};

export const rekomendasiApi = {
  daftarAnak: (idAnak: string) => api<{ data: Rekomendasi[] }>(`/rekomendasi/anak/${idAnak}`),
  generate: (idAnak: string, idRekomendasi?: string, signal?: AbortSignal) =>
    api<Rekomendasi>(`/rekomendasi/anak/${idAnak}/generate`, {
      method: 'POST',
      body: idRekomendasi ? { idRekomendasi } : {},
      signal,
    }),
  detail: (id: string) => api<Rekomendasi>(`/rekomendasi/${id}`),
  ubah: (id: string, payload: { isi?: string; pesanKader?: string }) =>
    api<Rekomendasi>(`/rekomendasi/${id}`, { method: 'PATCH', body: payload }),
  kirim: (id: string) => api<Rekomendasi>(`/rekomendasi/${id}/kirim`, { method: 'POST' }),
  antreanValidasi: () => api<AntreanValidasiResponse>('/konsulen/validasi'),
  detailValidasi: (id: string) => api<Rekomendasi>(`/konsulen/validasi/${id}`),
  setujui: (id: string) => api<Rekomendasi>(`/konsulen/validasi/${id}/setujui`, { method: 'POST' }),
  tolak: (id: string, alasan: string) =>
    api<Rekomendasi>(`/konsulen/validasi/${id}/tolak`, { method: 'POST', body: { alasan } }),
};

export const reminderApi = {
  ambil: () => api<ReminderResponse>('/reminder'),
  simpan: (payload: { tanggalPosyandu: string; jam?: string; kanalEmail: boolean }) =>
    api<ReminderResponse>('/reminder', { method: 'POST', body: payload }),
};

export const waliApi = {
  dashboard: (idAnak: string) => api<WaliDashboard>(`/wali/anak/${idAnak}`),
  aksiConsent: (
    idAnak: string,
    aksi: 'setuju' | 'cabut' | 'ajukan_hapus' | 'batalkan_hapus',
    alasan?: string,
    lingkup?: string[],
  ) =>
    api<{
      consent: DataConsent | null;
      riwayat: DataConsent[];
      rincian: import('./types').RincianConsent[];
      statusAnak: string;
    }>(`/wali/anak/${idAnak}/consent`, {
      method: 'POST',
      body: { aksi, alasan, ...(lingkup ? { lingkup } : {}) },
    }),
  unduhDokumen: async (idKasus: string) => {
    const { blob, filename } = await apiBlob(`/eskalasi/${idKasus}/dokumen-rujukan.pdf`);
    unduhBlob(blob, filename);
  },
};

export const konsulenApi = {
  anak: (params: { q?: string; alert?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params.q) qs.set('q', params.q);
    if (params.alert) qs.set('alert', params.alert);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return api<KonsulenAnakResponse>(`/konsulen/anak${suffix}`);
  },
  detailAnak: (idAnak: string) =>
    api<{
      anak: import('./types').AnakDetail;
      riwayat: import('./types').RiwayatKunjungan[];
      grafik: import('./types').GrafikBbu;
      consent: DataConsent | null;
      riwayatConsent: DataConsent[];
      eskalasi: { id: string; kode: string; status: string; statusLabel: string } | null;
    }>(`/konsulen/anak/${idAnak}`),
  laporan: (bulan?: string) => api<LaporanKonsulen>(`/konsulen/laporan${bulan ? `?bulan=${bulan}` : ''}`),
  csv: async (bulan?: string) => {
    const { blob, filename } = await apiBlob(`/konsulen/laporan/csv${bulan ? `?bulan=${bulan}` : ''}`);
    unduhBlob(blob, filename);
  },
};

export const eskalasiApi = {
  verifikasi: (idKasus: string, status: 'valid' | 'perlu_ukur_ulang', catatan?: string) =>
    api<DetailKasus>(`/konsulen/tinjauan/${idKasus}/verifikasi`, {
      method: 'POST',
      body: { status, catatan },
    }),
  keputusan: (idKasus: string, payload: { jenis: 'rujuk_dsa' | 'tangani_posyandu'; alasan: string; instruksi?: string }) =>
    api<DetailKasus>(`/konsulen/tinjauan/${idKasus}/keputusan`, { method: 'POST', body: payload }),
  unduhDokumen: async (idKasus: string) => {
    const { blob, filename } = await apiBlob(`/eskalasi/${idKasus}/dokumen-rujukan.pdf`);
    unduhBlob(blob, filename);
  },
};

// Dipakai halaman hasil/riwayat yang sudah ada.
export type { HasilPertumbuhan, SimpanKunjunganResult, AntreanKonsulenResponse };
export const _unused = null;

// ---------------------------------------------------------------------------
// Pendaftaran mandiri tanpa admin: Kader, Konsulen, ajakan, aktivasi wali.
// ---------------------------------------------------------------------------
export const pendaftaranApi = {
  posyandu: (q?: string) =>
    api<{ data: import('./types').PosyanduPublik[] }>(`/pendaftaran/posyandu${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  daftarKader: (payload: {
    nama: string;
    email: string;
    username: string;
    kataSandi: string;
    nik: string;
    nip: string;
    kontak: string;
    bukti: string;
    mode: 'klaim' | 'gabung';
    idPosyanduGabung?: string;
    posyandu?: {
      idPosyandu?: string;
      nama?: string;
      kodeWilayah?: string;
      alamat?: string;
      kelurahan?: string;
      kecamatan?: string;
      kota?: string;
      puskesmas?: string;
    };
    pernyataan: boolean;
  }) => api<{ ok: boolean; status: 'aktif' | 'menunggu_verifikasi'; pesan: string; accessToken?: string; user?: import('./api').SessionUser }>('/pendaftaran/kader', { method: 'POST', body: payload }),
  daftarKonsulen: (payload: {
    nama: string;
    email: string;
    username: string;
    kataSandi: string;
    kontak: string;
    nik?: string;
    nomorSip: string;
    nomorStr?: string;
    masaBerlakuSip: string;
    spesialisasi: string;
    institusi: string;
    bukti?: string;
    pernyataan: boolean;
  }) => api<{ ok: boolean; pesan: string; accessToken: string; user: import('./api').SessionUser }>('/pendaftaran/konsulen', { method: 'POST', body: payload }),
  infoAjakan: (token: string) => api<import('./types').InfoAjakan>(`/pendaftaran/ajakan/${encodeURIComponent(token)}`),
  terimaAjakan: (token: string) =>
    api<{ ok: boolean; idPosyandu: string; namaPosyandu: string; pesan: string }>('/pendaftaran/ajakan/terima', {
      method: 'POST',
      body: { token },
    }),
  infoAktivasi: (token: string) => api<import('./types').InfoAktivasi>(`/pendaftaran/aktivasi/${encodeURIComponent(token)}`),
  aktivasi: (token: string, kataSandi: string) =>
    api<{ ok: boolean; idAnak: string | null; accessToken: string; user: import('./api').SessionUser }>('/pendaftaran/aktivasi', {
      method: 'POST',
      body: { token, kataSandi },
    }),
  panelKader: () => api<import('./types').PanelKaderResponse>('/kader/posyandu'),
  undangKader: (email: string) =>
    api<{ ok: boolean; id: string; idKader: string; nama: string; email: string; kedaluwarsa: string; tautanDemo?: string }>(
      '/kader/posyandu/ajakan',
      { method: 'POST', body: { email } },
    ),
  batalkanAjakan: (idAjakan: string) => api<{ ok: boolean }>(`/kader/posyandu/ajakan/${idAjakan}`, { method: 'DELETE' }),
  putusanTautan: (idKonsulen: string, aksi: 'setujui' | 'tolak', alasan?: string) =>
    api<{ ok: boolean; idKonsulen: string; nama: string; status: string }>(`/kader/posyandu/konsulen/${idKonsulen}/putusan`, {
      method: 'POST',
      body: { aksi, alasan },
    }),
  panelKonsulen: () => api<import('./types').PanelKonsulenResponse>('/konsulen/posyandu'),
  ajukanTautan: (kodePosyandu: string) =>
    api<{ ok: boolean; idPosyandu: string; namaPosyandu: string; pesan: string }>('/konsulen/posyandu/tautan', {
      method: 'POST',
      body: { kodePosyandu },
    }),
};

// Pengelolaan akun wali oleh Kader (dibuat terpisah dari tambah anak).
export const kaderWaliApi = {
  daftar: () => api<{ data: WaliAkunRingkas[] }>('/kader/wali'),
  tambah: (payload: { nama: string; username: string; email: string; kontak: string }) =>
    api<TambahWaliResult>('/kader/wali', { method: 'POST', body: payload }),
  kirimUlang: (idWali: string) =>
    api<{ ok: boolean; kedaluwarsa: string; tautanDemo?: string }>(`/kader/wali/${idWali}/kirim-ulang`, {
      method: 'POST',
    }),
  batalkanUndangan: (idWali: string) =>
    api<{ ok: boolean }>(`/kader/wali/${idWali}/undangan`, { method: 'DELETE' }),
};

// Pengaturan akun sendiri (semua peran) dan profil Posyandu (Kader).
export const akunApi = {
  ubahProfil: (payload: { nama?: string; kontak?: string }) =>
    api<import('./api').SessionUser>('/auth/profil', { method: 'PATCH', body: payload }),
  ubahKataSandi: (payload: { kataSandiLama: string; kataSandiBaru: string }) =>
    api<{ ok: boolean; accessToken: string; user: import('./api').SessionUser }>('/auth/ubah-kata-sandi', {
      method: 'POST',
      body: payload,
    }),
  ubahPosyandu: (payload: { alamat?: string; kelurahan?: string; kecamatan?: string; kota?: string; puskesmas?: string }) =>
    api<import('./types').DataPosyanduVerifikasi>('/kader/posyandu/profil', { method: 'PATCH', body: payload }),
};
