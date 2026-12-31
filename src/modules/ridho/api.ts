import { api } from '../../core/api';
import type {
  AntreanKonsulenResponse,
  AntreanResponse,
  AnakDetail,
  DetailKasus,
  HasilPertumbuhan,
  NotifikasiItem,
  RingkasanKader,
  SimpanKunjunganResult,
} from '../../core/types';

// Semua panggilan API untuk modul Ridho (SD-03 & SD-06).
// Setiap fungsi hanya membungkus endpoint backend NestJS agar halaman mudah dibaca.

export interface DataAnakDetail {
  anak: AnakDetail;
  kunjungan: HasilPertumbuhan['riwayat'];
  kunjunganTerakhir: HasilPertumbuhan['riwayat'][number] | null;
  eskalasi: HasilPertumbuhan['eskalasi'];
  grafik: HasilPertumbuhan['grafik'];
}

export const ridhoApi = {
  antreanKader: (params?: { q?: string; filter?: string }) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.filter) qs.set('filter', params.filter);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return api<AntreanResponse>(`/kader/antrean${suffix}`);
  },

  detailAnak: (idAnak: string) => api<DataAnakDetail>(`/kader/anak/${idAnak}`),

  hasilAnak: (idAnak: string, idKunjungan?: string) => {
    const qs = idKunjungan ? `?kunjungan=${idKunjungan}` : '';
    return api<HasilPertumbuhan>(`/kader/hasil/${idAnak}${qs}`);
  },

  simpanKunjungan: (payload: {
    idAnak: string;
    tanggalUkur: string;
    beratKg: number;
    tinggiCm: number;
    caraUkur: 'telentang' | 'berdiri';
    kondisi?: string;
    catatan?: string;
    konfirmasiJanggal?: boolean;
    alergi?: string;
    preferensi?: string;
    anggaranHarian?: number;
  }) => api<SimpanKunjunganResult>('/kader/kunjungan', { method: 'POST', body: payload }),

  ajukanEskalasi: (idAnak: string, catatanKlinis: string) =>
    api<DetailKasus>(`/eskalasi/anak/${idAnak}`, {
      method: 'POST',
      body: { catatanKlinis },
    }),

  detailKasus: (idKasus: string) => api<DetailKasus>(`/eskalasi/${idKasus}`),

  jawabPermintaanData: (idKasus: string, jawaban: string) =>
    api<{ id: string; status: string; statusLabel: string }>(`/eskalasi/${idKasus}/jawab-data`, {
      method: 'POST',
      body: { jawaban },
    }),

  antreanKonsulen: () => api<AntreanKonsulenResponse>('/konsulen/tinjauan'),

  terimaKasus: (idKasus: string) =>
    api<{ id: string; kode: string; status: string; statusLabel: string; sudahDiterima: boolean }>(
      `/konsulen/tinjauan/${idKasus}/terima`,
      { method: 'POST' },
    ),

  simpanCatatanTelaah: (idKasus: string, isi: string) =>
    api<{ id: string; waktu: string; isi: string; konsulen: string }>(`/konsulen/tinjauan/${idKasus}/catatan`, {
      method: 'POST',
      body: { isi },
    }),

  mintaDataTambahan: (idKasus: string, isi: string) =>
    api<{ idPermintaan: string; id: string; status: string; statusLabel: string }>(
      `/konsulen/tinjauan/${idKasus}/minta-data`,
      { method: 'POST', body: { isi } },
    ),

  notifikasi: (hanyaBelumDibaca = false) =>
    api<{ belumDibaca: number; data: NotifikasiItem[] }>(
      `/notifikasi${hanyaBelumDibaca ? '?belumDibaca=true' : ''}`,
    ),

  bacaNotifikasi: (id: string) =>
    api<{ ok: boolean }>(`/notifikasi/${id}/baca`, { method: 'POST' }),

  bacaSemuaNotifikasi: () => api<{ ok: boolean }>('/notifikasi/baca-semua', { method: 'POST' }),

  ringkasanKader: () =>
    api<{
      tanggal: string;
      posyandu: { id: string; nama: string; alamat: string | null } | null;
      ringkasan: RingkasanKader;
    }>('/kader/ringkasan'),
};
