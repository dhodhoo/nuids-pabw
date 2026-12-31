// Tipe respons API backend Nuids (semua modul).

export type StatusToken = 'ok' | 'warn' | 'danger' | 'over' | 'info';
export type BadgeStatus = StatusToken;
export type AlertLevel = 'aman' | 'pemantauan' | 'konsultasi';

export interface IndeksHasil {
  kunci: 'bbu' | 'tbu' | 'bbtb';
  label: string;
  z: number;
  zTeks: string;
  kategori: string;
  status: string;
  statusLabel: string;
  tingkat?: AlertLevel;
}

export interface KunjunganTerakhir {
  id: string;
  tanggalUkur: string;
  beratKg: number;
  tinggiCm: number;
  alert: AlertLevel | null;
  alertLabel: string | null;
  zBbu: number | null;
  zTbu: number | null;
  zBbtb: number | null;
  kategoriBbu: string | null;
  kategoriTbu: string | null;
  kategoriBbtb: string | null;
  statusBbu: string | null;
  statusTbu: string | null;
  statusBbtb: string | null;
}

export interface KasusAktif {
  id: string;
  idKunjungan: string;
  kode: string;
  status: string;
  statusLabel: string;
  diajukanPada: string;
  diterimaPada: string | null;
}

export interface ItemAntrean {
  id: string;
  nik: string;
  nama: string;
  inisial: string;
  jenisKelamin: 'L' | 'P';
  tanggalLahir: string;
  umur: string;
  namaIbu: string | null;
  posyandu: string;
  idPosyandu: string;
  alergi: string | null;
  preferensi: string | null;
  anggaranHarian: number | null;
  status: string;
  statusLabel: string;
  idWali: string | null;
  namaWali: string | null;
  consentStatus: string | null;
  consentWaktu: string | null;
  consentKeterangan: string | null;
  diukurHariIni: boolean;
  kunjunganTerakhir: KunjunganTerakhir | null;
  eskalasi: KasusAktif | null;
  belumDieskalasi: boolean;
  perluTindakLanjut: boolean;
  masukPemantauan: boolean;
}

export interface RingkasanKader {
  totalAnak: number;
  sudahDiukurHariIni: number;
  belumDiukurHariIni: number;
  cakupanBulanPersen: number;
  perluTindakLanjut: number;
  belumDieskalasi: number;
  daftarPemantauan: number;
  menungguConsent: number;
  belumAktif: number;
  totalKunjungan: number;
  totalEskalasi: number;
  reminderAktif: { tanggalPosyandu: string; jam: string | null; jumlahPenerima: number } | null;
}

export interface AntreanResponse {
  tanggal: string;
  posyandu: { id: string; nama: string; alamat: string | null } | null;
  ringkasan: RingkasanKader;
  items: ItemAntrean[];
}

export interface RiwayatKunjungan {
  id: string;
  tanggalUkur: string;
  beratKg: number;
  tinggiCm: number;
  caraUkur: string;
  kondisi: string | null;
  catatan: string | null;
  versiTabel: string;
  alert: AlertLevel;
  alertLabel: string;
  kalimat: string;
  langkahBerikutnya: string;
  indeks: IndeksHasil[];
}

export interface GrafikSeri {
  median: [number, number][];
  plus2: [number, number][];
  minus2: [number, number][];
  plus3: [number, number][];
  minus3: [number, number][];
}

export interface TitikGrafik {
  x: number;
  y: number;
  /** Nilai sumbu x dalam satuan asli: usia (bulan) atau tinggi (cm) untuk BB/TB. */
  xValue: number;
  usiaBulan: number | null;
  nilai: number;
  median: number;
  z: number;
  zTeks: string;
  status: string;
  statusLabel: string;
  tanggalUkur: string;
}

export interface GrafikBbu {
  indikator: 'bbu';
  label: string;
  satuan: string;
  xLabel?: string;
  xMin?: number;
  xMaks: number;
  xTicks?: number[];
  yMaks: number;
  yTicks?: number[];
  seri: GrafikSeri;
  titik: (TitikGrafik & { beratKg: number })[];
}

export interface GrafikIndikator {
  indikator: 'bbu' | 'tbu' | 'bbtb';
  label: string;
  satuan: string;
  xLabel: string;
  xMin: number;
  xMaks: number;
  xTicks: number[];
  yMaks: number;
  yTicks: number[];
  seri: GrafikSeri;
  titik: TitikGrafik[];
}

export interface GrafikLengkap {
  bbu: GrafikBbu;
  tbu: GrafikIndikator;
  bbtb: GrafikIndikator;
}

export interface DataConsent {
  id: string;
  jenis: string;
  status: string;
  waktuDiberikan: string | null;
  waktuDicabut: string | null;
  keterangan: string | null;
  dibuatPada: string;
  oleh: string | null;
  lingkup: string[] | null;
}

export interface LingkupConsent {
  kode: string;
  judul: string;
  deskripsi: string;
  dataPribadi: string[];
  penerima: string;
  wajib: boolean;
  tanpaConsent: string;
}

export interface RincianConsent extends LingkupConsent {
  disetujui: boolean;
  waktuDiberikan: string | null;
  waktuDicabut: string | null;
}

export interface LingkupAktif {
  pemrosesan_data: boolean;
  telaah_konsulen: boolean;
  rekomendasi_gizi: boolean;
  pengingat_kunjungan: boolean;
}

export interface AnakDetail {
  id: string;
  nik: string;
  nama: string;
  inisial: string;
  jenisKelamin: 'L' | 'P';
  tanggalLahir: string;
  umur: string;
  namaIbu: string | null;
  posyandu: string;
  idPosyandu?: string;
  alergi: string | null;
  preferensi: string | null;
  anggaranHarian: number | null;
  status: string;
  statusLabel?: string;
  idWali: string | null;
  namaWali: string | null;
  consentStatus?: string | null;
  consentWaktu?: string | null;
  consentKeterangan?: string | null;
}

export interface AnakDetailResponse {
  data: AnakDetail & {
    consent: DataConsent | null;
    riwayatConsent: DataConsent[];
    rincianConsent: RincianConsent[];
    kunjungan: RiwayatKunjungan[];
    waliAkun?: {
      id: string;
      nama: string;
      email: string;
      username: string | null;
      kontak: string | null;
      statusAkun: string;
    } | null;
    undangan?: UndanganWaliRingkas | null;
  };
}

export interface TambahAnakResult {
  anak: AnakDetail;
  wali: {
    id: string;
    nama: string;
    email: string;
    username?: string | null;
    dibuatBaru: boolean;
    statusAktivasi?: string;
    undangan?: {
      id: string;
      status: string;
      kedaluwarsa: string;
      tautanDemo?: string;
    } | null;
  };
  consent: DataConsent | null;
}

export interface WaliAkunRingkas {
  id: string;
  nama: string;
  email: string;
  username: string | null;
  kontak: string | null;
  statusAkun: string;
  dibuatPada: string;
  jumlahAnak: number;
  undangan: {
    id: string;
    status: 'menunggu' | 'aktif' | 'kedaluwarsa' | 'dibatalkan';
    kedaluwarsa: string;
  } | null;
}

export interface TambahWaliResult {
  id: string;
  nama: string;
  email: string;
  username: string;
  kontak: string;
  statusAkun: string;
  undangan: {
    id: string;
    status: string;
    kedaluwarsa: string;
    tautanDemo?: string;
  };
}

export interface HasilPertumbuhan {
  anak: AnakDetail;
  kunjungan: RiwayatKunjungan | null;
  hasil: {
    versiTabel: string;
    alert: AlertLevel;
    alertLabel: string;
    kalimat: string;
    langkahBerikutnya: string;
    zBbu: number;
    zTbu: number;
    zBbtb: number;
    indeks: IndeksHasil[];
  } | null;
  eskalasi: KasusAktif | null;
  belumDieskalasi: boolean;
  perluAjukanEskalasi: boolean;
  riwayat: RiwayatKunjungan[];
  grafik: GrafikBbu;
}

export interface NilaiJanggal {
  kode: string;
  pesan: string;
}

export interface SimpanKunjunganResult {
  kunjungan: {
    id: string;
    idAnak: string;
    tanggalUkur: string;
    beratKg: number;
    tinggiCm: number;
    caraUkur: string;
    kondisi: string | null;
    catatan: string | null;
  };
  hasil: {
    versiTabel: string;
    zBbu: number;
    zTbu: number;
    zBbtb: number;
    kategoriBbu: string;
    kategoriTbu: string;
    kategoriBbtb: string;
    statusBbu: string;
    statusTbu: string;
    statusBbtb: string;
    alert: AlertLevel;
    alertLabel: string;
    kalimat: string;
    langkahBerikutnya: string;
    indeks: IndeksHasil[];
  } | null;
  nilaiJanggal: NilaiJanggal[];
  butuhKonfirmasi: boolean;
  perluEskalasi: boolean;
  masukPemantauan: boolean;
  kunjunganUlangUntukKasus: { id: string; kode: string } | null;
}

export interface DetailKasus {
  posyanduId: string;
  kasus: {
    id: string;
    kode: string;
    status: string;
    statusLabel: string;
    catatanKlinis: string;
    diajukanPada: string;
    diterimaPada: string | null;
    selesaiPada: string | null;
    idKunjungan: string;
    kader: { id: string; nama: string | null };
    konsulen: { id: string; nama: string | null; nomorSip: string | null } | null;
  };
  anak: AnakDetail & { namaWali: string | null };
  kunjungan: RiwayatKunjungan | null;
  hasil: HasilPertumbuhan['hasil'];
  riwayat: RiwayatKunjungan[];
  grafik: GrafikBbu;
  rekomendasi: { id: string; isi: string; status: string; pesanKader: string | null; dibuatPada: string }[];
  verifikasiUkur: {
    id: string;
    status: string;
    statusLabel: string;
    catatan: string | null;
    waktu: string;
    konsulen: string | null;
  }[];
  keputusan: {
    id: string;
    jenis: string;
    jenisLabel: string;
    alasan: string;
    instruksi: string | null;
    waktu: string;
    konsulen: { id: string; nama: string | null; nomorSip: string | null };
    dokumen: { id: string; nomor: string; tanggal: string; tujuan: string } | null;
  } | null;
  catatanTelaah: { id: string; isi: string; waktu: string; konsulen: string | null }[];
  permintaanData: {
    id: string;
    isi: string;
    status: string;
    jawabanKader: string | null;
    waktuDijawab: string | null;
    dibuatPada: string;
    konsulen: string | null;
    kader: string | null;
  }[];
}

export interface AntreanKonsulenItem {
  id: string;
  kode: string;
  status: string;
  statusLabel: string;
  diajukanPada: string;
  diterimaPada: string | null;
  catatanKlinis: string;
  namaKader: string | null;
  anak: {
    id: string;
    nik: string;
    nama: string;
    inisial: string;
    jenisKelamin: 'L' | 'P';
    tanggalLahir: string;
    umur: string;
    namaIbu: string | null;
    posyandu: string;
  };
  kunjungan: {
    id: string;
    tanggalUkur: string;
    beratKg: number;
    tinggiCm: number;
    alert: AlertLevel;
    alertLabel: string;
    zBbu: number;
    zTbu: number;
    zBbtb: number;
    zBbuTeks: string;
    zTbuTeks: string;
    zBbtbTeks: string;
    kategoriBbu: string;
    kategoriTbu: string;
    kategoriBbtb: string;
  };
}

export interface AntreanKonsulenResponse {
  tanggal: string;
  ringkasan: {
    total: number;
    menungguTelaah: number;
    dalamTelaah: number;
    siapDiputuskan?: number;
    menungguData?: number;
    menungguUkurUlang?: number;
  };
  items: AntreanKonsulenItem[];
}

export interface NotifikasiItem {
  id: string;
  idKasus: string | null;
  jenis: string;
  kanal: string;
  judul: string;
  isi: string;
  tautan: string | null;
  sudahDibaca: boolean;
  dibuatPada: string;
}

export interface MenuRekomendasi {
  id: string;
  waktuMakan: string | null;
  nama: string | null;
  totalBiaya: number;
  alasanGizi: string | null;
  bahan: { id: string; nama: string; harga: number; alergen?: string[]; jumlah?: number }[];
}

export interface Rekomendasi {
  id: string;
  idAnak: string;
  status: string;
  statusLabel: string;
  isi: string;
  sangkalan: string;
  pesanKader: string | null;
  alasanPenolakan: string | null;
  catatanKeterbatasan: string | null;
  sumber: string;
  dibuatPada: string;
  diperbaruiPada: string;
  waktuValidasi: string | null;
  validator: string | null;
  anak: AnakDetail;
  alergi: string | null;
  preferensi: string | null;
  anggaranHarian: number | null;
  konsulenPosyandu: { nama: string; nomorSip: string | null } | null;
  kunjungan: RiwayatKunjungan | null;
  menu: MenuRekomendasi[];
  totalBiaya: number;
}

export interface AntreanValidasiResponse {
  ringkasan: { total: number; menungguValidasi: number };
  items: Rekomendasi[];
}

export interface PenerimaReminder {
  id: string;
  nama: string;
  email: string;
  kontak: string | null;
  namaAnak: string;
}

export interface ReminderResponse {
  posyandu: { id: string; nama: string; alamat: string | null; kota: string | null } | null;
  reminder: {
    id: string;
    tanggalPosyandu: string;
    jam: string;
    kanalEmail: boolean;
    aktif: boolean;
    h3: { tanggal: string; jam: string };
    h0: { tanggal: string; jam: string };
    jumlahPenerima: number;
    penerima: PenerimaReminder[];
  } | null;
}

export interface RekomendasiWali {
  id: string;
  idKunjungan: string | null;
  isi: string;
  sangkalan: string | null;
  pesanKader: string | null;
  waktuValidasi: string | null;
  validator: string | null;
  penulis: string | null;
  dibuatPada: string;
  menu: MenuRekomendasi[];
  totalBiaya: number;
}

export interface WaliDashboard {
  anak: AnakDetail;
  consent: DataConsent | null;
  riwayatConsent: DataConsent[];
  rincianConsent: RincianConsent[];
  lingkupAktif: LingkupAktif;
  aksesTerbatas: boolean;
  hasil: HasilPertumbuhan['hasil'];
  kunjungan: RiwayatKunjungan | null;
  riwayat: RiwayatKunjungan[];
  grafik: GrafikLengkap | null;
  rekomendasi: RekomendasiWali[];
  keputusan: {
    idKasus: string;
    kode: string;
    jenis: string;
    jenisLabel: string;
    alasan: string;
    instruksi: string | null;
    waktu: string;
    konsulen: { nama: string | null; nomorSip: string | null };
    dokumen: { id: string; nomor: string; tanggal: string; tujuan: string } | null;
  } | null;
  kasusAktif: { id: string; kode: string; status: string; statusLabel: string } | null;
  reminder: { tanggalPosyandu: string; jam: string } | null;
  pesanKader: { pesan: string; namaKader: string | null; dibuatPada: string } | null;
  hariIni: string;
}

export interface AnakKonsulenItem extends AnakDetail {
  statusLabel?: string;
  consentStatus?: string | null;
  kunjunganTerakhir: KunjunganTerakhir | null;
}

export interface KonsulenAnakResponse {
  posyandu: { id: string; nama: string; alamat: string | null; kota: string | null } | null;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  items: AnakKonsulenItem[];
}

export interface LaporanKonsulen {
  periode: string;
  tanggalDibuat: string;
  posyandu: { id: string; nama: string; alamat: string | null; kota: string | null } | null;
  totalAnak: number;
  totalAktif: number;
  diukurBulanIni: number;
  cakupanPersen: number;
  sebaran: { aman: number; pemantauan: number; konsultasi: number };
  perluTindakLanjut: number;
  belumDieskalasi: number;
  menungguConsent: number;
  eskalasiSelesai: number;
  rujukanDsa: number;
  rekomendasiTervalidasi: number;
  pemantauan: number;
  menungguTelaahLebih24Jam: number;
  kasusTerbaru: {
    id: string;
    kode: string;
    namaAnak: string;
    status: string;
    statusLabel: string;
    jenis: string | null;
    jenisLabel: string | null;
    diajukanPada: string;
  }[];
}

// ---------------------------------------------------------------------------
// Pendaftaran mandiri, verifikasi Posyandu, ajakan Kader, tautan Konsulen.
// ---------------------------------------------------------------------------
export interface PosyanduPublik {
  id: string;
  nama: string;
  alamat: string | null;
  kelurahan: string | null;
  kecamatan: string | null;
  kota: string | null;
  kodeWilayah: string | null;
  puskesmas: string | null;
  terklaim?: boolean;
  jumlahKader?: number;
  statusPengajuan?: string | null;
  alasan?: string | null;
  diajukanPada?: string | null;
  diputuskanPada?: string | null;
}

export interface DataPosyanduVerifikasi {
  id: string;
  nama: string;
  kodeWilayah: string | null;
  alamat: string | null;
  kelurahan: string | null;
  kecamatan: string | null;
  kota: string | null;
  puskesmas: string | null;
  diklaimOleh: string | null;
  diklaimPada: string | null;
  terverifikasi: boolean;
  diverifikasiPada: string | null;
  jumlahKader: number;
}

export interface KaderPanelRingkas {
  id: string;
  nama: string;
  email: string;
  username?: string | null;
  nip: string | null;
  kontak?: string | null;
  status?: string;
  nik?: string | null;
  bukti?: string | null;
  diajukanPada?: string;
}

export interface AjakanKaderItem {
  id: string;
  idKader: string;
  nama: string;
  email: string;
  nip: string | null;
  kedaluwarsa: string;
  dibuatPada: string;
  tautanDemo?: string;
}

export interface TautanKonsulenItem {
  idKonsulen: string;
  nama: string;
  email?: string;
  nomorSip: string | null;
  nomorStr: string | null;
  masaBerlakuSip: string | null;
  spesialisasi: string | null;
  institusi: string | null;
  status: string;
  diajukanPada: string;
  diputuskanPada: string | null;
  alasan: string | null;
}

export interface PanelKaderResponse {
  posyandu: DataPosyanduVerifikasi | null;
  menungguVerifikasi: boolean;
  kader: KaderPanelRingkas[];
  kaderMenunggu: KaderPanelRingkas[];
  ajakan: AjakanKaderItem[];
  konsulen: TautanKonsulenItem[];
}

export interface PanelKonsulenResponse {
  konsulen: {
    id: string;
    nama: string;
    email: string;
    username: string | null;
    nomorSip: string | null;
    nomorStr: string | null;
    masaBerlakuSip: string | null;
    spesialisasi: string | null;
    institusi: string | null;
    status: string;
    idPosyandu: string | null;
    namaPosyandu: string | null;
  } | null;
  posyandu: PosyanduPublik[];
}

export interface UndanganWaliRingkas {
  id: string;
  nama: string;
  email: string;
  username: string;
  kontak: string | null;
  kedaluwarsa: string;
  dibuatPada: string;
  status: 'menunggu' | 'aktif' | 'kedaluwarsa' | 'dibatalkan';
  tautanDemo?: string;
}

export interface InfoAktivasi {
  valid: boolean;
  jenis: 'wali';
  nama: string;
  email: string;
  username: string;
  namaAnak: string | null;
  namaPosyandu: string;
  idAnak: string | null;
  kedaluwarsa: string;
}

export interface InfoAjakan {
  valid: boolean;
  posyandu: { nama: string; alamat: string | null; kota: string | null; kodeWilayah: string | null };
  kader: { nama: string; email: string; nip: string | null };
  kedaluwarsa: string;
}
