// Klien API sederhana ke backend NestJS (folder backend/).
// Base URL diambil dari VITE_API_URL; default http://localhost:3000/api.
const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000/api';

const TOKEN_KEY = 'nuids_token';
const USER_KEY = 'nuids_user';

export interface SessionUser {
  id: string;
  email: string;
  nama: string;
  username?: string | null;
  peran: 'kader' | 'konsulen' | 'orang_tua';
  idPosyandu: string | null;
  namaPosyandu?: string | null;
  nomorSip?: string | null;
  nip?: string | null;
  kontak?: string | null;
  statusKader?: string | null;
  statusKonsulen?: string | null;
  statusAkun?: string | null;
  masaBerlakuSip?: string | null;
  institusi?: string | null;
  spesialisasi?: string | null;
}

export function ambilToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function simpanSesi(token: string, user: SessionUser) {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function hapusSesi() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function ambilUserTersimpan(): SessionUser | null {
  const raw = sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  status: number;
  body: Record<string, unknown>;

  constructor(status: number, message: string, body: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

function bacaPesan(status: number, body: Record<string, unknown>, path: string): string {
  const mentah = typeof body.message === 'string' ? body.message : '';
  if (status === 401 && path === '/auth/login') {
    const teksKecil = mentah.toLowerCase();
    if (
      teksKecil.includes('dikunci') ||
      teksKecil.includes('aktivasi') ||
      teksKecil.includes('verifikasi') ||
      teksKecil.includes('ditolak') ||
      teksKecil.includes('menunggu')
    ) {
      return mentah;
    }
    return 'Identitas atau kata sandi tidak cocok. Coba lagi.';
  }
  if (typeof body.message === 'string') return body.message;
  if (Array.isArray(body.message)) return (body.message as string[]).join(', ');
  if (typeof body.pesan === 'string') return body.pesan;
  return `Permintaan gagal (${status})`;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = ambilToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(0, 'Dibatalkan');
    }
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
  }

  const teks = await response.text();
  let data: unknown = null;
  if (teks) {
    try {
      data = JSON.parse(teks);
    } catch {
      data = { message: teks };
    }
  }

  if (!response.ok) {
    const body = (data ?? {}) as Record<string, unknown>;
    const pesan = bacaPesan(response.status, body, path);
    if (response.status === 401) {
      window.dispatchEvent(new Event('nuids:sesi-habis'));
    }
    throw new ApiError(response.status, pesan, body);
  }

  return data as T;
}

export async function apiBlob(path: string): Promise<{ blob: Blob; filename: string }> {
  const headers: Record<string, string> = {};
  const token = ambilToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { headers });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
  }
  if (!response.ok) {
    const teks = await response.text();
    let body: Record<string, unknown> = {};
    try {
      body = JSON.parse(teks) as Record<string, unknown>;
    } catch {
      body = { message: teks };
    }
    throw new ApiError(response.status, bacaPesan(response.status, body, path), body);
  }
  const disposition = response.headers.get('Content-Disposition') ?? '';
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  const filename = match?.[1] ?? 'dokumen.pdf';
  const blob = await response.blob();
  return { blob, filename };
}

export function unduhBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
