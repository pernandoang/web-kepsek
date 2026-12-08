export type Jenjang = 'SD' | 'SMP' | 'SMA' | 'SMK'

export type NavMenuId =
  | 'dashboard'
  | 'pbd'
  | 'kalender'
  | 'rkjm'
  | 'rkt'
  | 'rkas'
  | 'kosp'

export type CapaianLabel = 'Kurang' | 'Sedang' | 'Baik'

export interface SchoolIdentity {
  namaSekolah: string
  npsn: string
  jenjang: Jenjang
  tahunAjaran: string
  namaKepsek: string
  nipKepsek: string
  alamat: string
  dinasPendidikan: string
}

export interface IndikatorPbd {
  kode: string
  nama: string
  skor: number
  capaianResmi?: CapaianLabel
  perubahanSkor?: string
  peringkatKab?: string
  peringkatNasional?: string
  refleksi: string
  rekomendasi: string
  standarSnp: string
  komponenBos: string
  estimasiBiaya: number
  penanggungJawab: string
}

export interface RekomendasiPrioritasItem {
  id: string
  kodeIdentifikasi: string
  identifikasi: string
  capaian: string
  skor: string
  akarLevel1: string
  akarLevel2: string
  kegiatanBenahi: string
  inspirasi: string
  tautanReferensi: string
  kegiatanArkas: string[]
}

export interface RaporImportMeta {
  fileName: string
  namaSekolah?: string
  tahun?: string
  diperbarui?: string
  totalIndikatorDibaca: number
  totalRekomendasiPrioritas: number
}

export type JenisAgenda = 'kegiatan' | 'asesmen' | 'libur'

export interface AgendaKalender {
  id: string
  tanggal: string // YYYY-MM-DD
  jenis: JenisAgenda
  nama: string
}

export interface ProgramRkjm {
  id: string
  standar: string
  program: string
  target: string
  tahun: [boolean, boolean, boolean, boolean]
}

export interface KegiatanRkt {
  id: string
  akarMasalah: string
  kegiatan: string
  indikator: string
  jadwal: string
  penanggungJawab: string
}

export interface ItemRkas {
  id: string
  komponen: string
  uraian: string
  volume: number
  satuan: string
  hargaSatuan: number
}

export interface KospData {
  bab1: string
  bab1Custom: boolean
  visi: string
  misi: string
  tujuan: string
  bab34: string
  bab5: string
}

export interface AppState {
  isLoggedIn: boolean
  school: SchoolIdentity
  indikator: IndikatorPbd[]
  rekomendasiPrioritas: RekomendasiPrioritasItem[]
  raporMeta: RaporImportMeta | null
  agenda: AgendaKalender[]
  rkjm: ProgramRkjm[]
  rkt: KegiatanRkt[]
  paguBos: number
  rkas: ItemRkas[]
  kosp: KospData
}
