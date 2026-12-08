import type {
  AgendaKalender,
  AppState,
  CapaianLabel,
  IndikatorPbd,
  ItemRkas,
  KegiatanRkt,
  ProgramRkjm,
  RekomendasiPrioritasItem,
  SchoolIdentity,
} from '../types.ts'
import { parseRaporCsvText } from './raporParser.ts'

export const STORAGE_KEY = 'simkepsek_mvp_state_v1'

export const STANDAR_SNP_OPTIONS = [
  'Standar Kompetensi Lulusan',
  'Standar Isi',
  'Standar Proses',
  'Standar Penilaian Pendidikan',
  'Standar PTK',
  'Standar Sarpras',
  'Standar Pengelolaan',
  'Standar Pembiayaan',
] as const

export const KOMPONEN_BOS_OPTIONS = [
  'Penerimaan Peserta Didik Baru',
  'Pengembangan Perpustakaan',
  'Kegiatan Pembelajaran & Ekstrakurikuler',
  'Asesmen & Evaluasi Pembelajaran',
  'Administrasi Kegiatan Sekolah',
  'Pengembangan Profesi Guru (PTK)',
  'Langganan Daya & Jasa',
  'Pemeliharaan Sarpras Sekolah',
  'Penyediaan Alat Multimedia',
] as const

export const JADWAL_TRIWULAN_OPTIONS = [
  'Triwulan 1 (Jul–Sep)',
  'Triwulan 2 (Okt–Des)',
  'Triwulan 3 (Jan–Mar)',
  'Triwulan 4 (Apr–Jun)',
  'Sepanjang Tahun (Triwulan 1–4)',
] as const

export const DEMO_SCHOOL: SchoolIdentity = {
  namaSekolah: 'SMP Negeri 1 Nusantara',
  npsn: '20401234',
  jenjang: 'SMP',
  tahunAjaran: '2026/2027',
  namaKepsek: 'Dr. Budi Santoso, M.Pd.',
  nipKepsek: '19780512 200312 1 004',
  alamat: 'Jl. Pendidikan No. 45, Kota Nusantara',
  dinasPendidikan: 'Dinas Pendidikan Kota Nusantara',
}

export const DEFAULT_INDIKATOR: IndikatorPbd[] = [
  {
    kode: 'A.1',
    nama: 'Kemampuan Literasi',
    skor: 64.5,
    refleksi:
      'Kompetensi membaca teks informasi dan sastra peserta didik masih perlu penguatan melalui pembiasaan literasi terstruktur.',
    rekomendasi:
      'Pengadaan buku pengayaan non-teks, revitalisasi pojok baca kelas, dan pelatihan strategi literasi lintas mata pelajaran.',
    standarSnp: 'Standar Kompetensi Lulusan',
    komponenBos: 'Pengembangan Perpustakaan',
    estimasiBiaya: 10200000,
    penanggungJawab: 'Kepala Perpustakaan',
  },
  {
    kode: 'A.2',
    nama: 'Kemampuan Numerasi',
    skor: 56.2,
    refleksi:
      'Kemampuan bernalar pada domain bilangan dan aljabar masih rendah; pembelajaran belum banyak menggunakan konteks nyata.',
    rekomendasi:
      'Workshop pembelajaran numerasi kontekstual, pengadaan alat peraga matematika, dan klinik numerasi siswa.',
    standarSnp: 'Standar Kompetensi Lulusan',
    komponenBos: 'Pengembangan Profesi Guru (PTK)',
    estimasiBiaya: 13000000,
    penanggungJawab: 'Wakasek Kurikulum',
  },
  {
    kode: 'A.3',
    nama: 'Karakter (Profil Pelajar Pancasila)',
    skor: 81.4,
    refleksi:
      'Kreativitas dan kemandirian peserta didik sudah baik, perlu konsistensi pada pelaksanaan projek P5.',
    rekomendasi:
      'Pelaksanaan Gelar Karya Projek Penguatan Profil Pelajar Pancasila (P5) berbasis kearifan lokal.',
    standarSnp: 'Standar Isi',
    komponenBos: 'Kegiatan Pembelajaran & Ekstrakurikuler',
    estimasiBiaya: 12000000,
    penanggungJawab: 'Koordinator P5',
  },
  {
    kode: 'D.1',
    nama: 'Kualitas Pembelajaran',
    skor: 68.0,
    refleksi:
      'Metode pembelajaran interaktif dan penerapan asesmen formatif berdiferensiasi belum merata di semua kelas.',
    rekomendasi:
      'In-House Training (IHT) Pembelajaran Berdiferensiasi dan optimalisasi Komunitas Belajar (Kombel) sekolah.',
    standarSnp: 'Standar Proses',
    komponenBos: 'Pengembangan Profesi Guru (PTK)',
    estimasiBiaya: 8500000,
    penanggungJawab: 'Ketua Kombel Sekolah',
  },
  {
    kode: 'D.4',
    nama: 'Iklim Keamanan Satuan Pendidikan',
    skor: 85.0,
    refleksi:
      'Lingkungan sekolah aman, namun pencegahan perundungan digital (cyberbullying) perlu terus diedukasikan.',
    rekomendasi:
      'Sosialisasi Tim Pencegahan dan Penanganan Kekerasan (TPPK) serta kampanye sekolah ramah anak.',
    standarSnp: 'Standar Pengelolaan',
    komponenBos: 'Kegiatan Pembelajaran & Ekstrakurikuler',
    estimasiBiaya: 5000000,
    penanggungJawab: 'Wakasek Kesiswaan',
  },
  {
    kode: 'D.8',
    nama: 'Iklim Kebinekaan',
    skor: 83.2,
    refleksi:
      'Toleransi dan kesetaraan gender di lingkungan sekolah terjaga dengan sangat baik.',
    rekomendasi:
      'Festival budaya nusantara dan penguatan moderasi beragama melalui kegiatan ekstrakurikuler.',
    standarSnp: 'Standar Pengelolaan',
    komponenBos: 'Kegiatan Pembelajaran & Ekstrakurikuler',
    estimasiBiaya: 6000000,
    penanggungJawab: 'Wakasek Kesiswaan',
  },
]

export function getStartYear(tahunAjaran: string): number {
  const match = tahunAjaran.match(/^(\d{4})/)
  return match ? Number(match[1]) : 2026
}

export function createDefaultAgenda(tahunAjaran: string): AgendaKalender[] {
  const y1 = getStartYear(tahunAjaran)
  const y2 = y1 + 1
  return [
    { id: 'ag-1', tanggal: `${y1}-07-13`, jenis: 'kegiatan', nama: 'Hari Pertama Masuk Sekolah & MPLS Peserta Didik Baru' },
    { id: 'ag-2', tanggal: `${y1}-08-17`, jenis: 'libur', nama: 'Libur Nasional HUT Kemerdekaan RI' },
    { id: 'ag-3', tanggal: `${y1}-09-07`, jenis: 'asesmen', nama: 'Pelaksanaan Asesmen Nasional Berbasis Komputer (ANBK)' },
    { id: 'ag-4', tanggal: `${y1}-10-12`, jenis: 'kegiatan', nama: 'Gelar Karya Projek Penguatan Profil Pelajar Pancasila (P5)' },
    { id: 'ag-5', tanggal: `${y1}-12-07`, jenis: 'asesmen', nama: 'Asesmen Sumatif Akhir Semester (ASAS) Ganjil' },
    { id: 'ag-6', tanggal: `${y1}-12-19`, jenis: 'kegiatan', nama: 'Pembagian Rapor Semester Ganjil' },
    { id: 'ag-7', tanggal: `${y1}-12-25`, jenis: 'libur', nama: 'Libur Hari Raya Natal & Libur Semester Ganjil' },
    { id: 'ag-8', tanggal: `${y2}-01-04`, jenis: 'kegiatan', nama: 'Hari Pertama Masuk Semester Genap' },
    { id: 'ag-9', tanggal: `${y2}-03-15`, jenis: 'asesmen', nama: 'Asesmen Sumatif Akhir Jenjang / Ujian Sekolah' },
    { id: 'ag-10', tanggal: `${y2}-06-07`, jenis: 'asesmen', nama: 'Asesmen Sumatif Akhir Tahun (ASAT)' },
    { id: 'ag-11', tanggal: `${y2}-06-19`, jenis: 'kegiatan', nama: 'Pembagian Rapor Kenaikan Kelas' },
  ]
}

export const DEFAULT_RKJM: ProgramRkjm[] = [
  {
    id: 'rkjm-1',
    standar: 'Standar Kompetensi Lulusan',
    program: 'Peningkatan Capaian Numerasi dan Literasi Peserta Didik Berbasis PBD',
    target: 'Skor Rapor Numerasi & Literasi ≥ 80 (Kategori Baik)',
    tahun: [true, true, true, true],
  },
  {
    id: 'rkjm-2',
    standar: 'Standar Proses',
    program: 'Implementasi Pembelajaran Berdiferensiasi & Digitalisasi Kelas',
    target: '100% Guru menerapkan pembelajaran interaktif & TIK',
    tahun: [true, true, true, false],
  },
  {
    id: 'rkjm-3',
    standar: 'Standar PTK',
    program: 'Penguatan Komunitas Belajar (Kombel) & Sertifikasi Kompetensi Guru',
    target: 'Minimal 4 kali IHT/Workshop per tahun ajaran',
    tahun: [true, true, true, true],
  },
  {
    id: 'rkjm-4',
    standar: 'Standar Sarpras',
    program: 'Modernisasi Perpustakaan Digital & Alat Peraga Sains/Matematika',
    target: 'Rasio buku & alat peraga terpenuhi 100%',
    tahun: [true, true, false, false],
  },
  {
    id: 'rkjm-5',
    standar: 'Standar Pengelolaan',
    program: 'Penguatan Sekolah Ramah Anak dan Kinerja TPPK',
    target: 'Zero kasus perundungan & Indeks Iklim Keamanan > 88',
    tahun: [true, true, true, true],
  },
]

export const DEFAULT_RKT: KegiatanRkt[] = [
  {
    id: 'rkt-1',
    akarMasalah: 'A.2 Kemampuan Numerasi (Skor 56.2)',
    kegiatan: 'Workshop Pembelajaran Numerasi Kontekstual & Klinik Numerasi Siswa',
    indikator: 'Kenaikan skor numerasi minimal 15 poin pada simulasi ANBK',
    jadwal: 'Triwulan 1 (Jul–Sep)',
    penanggungJawab: 'Wakasek Kurikulum',
  },
  {
    id: 'rkt-2',
    akarMasalah: 'A.1 Kemampuan Literasi (Skor 64.5)',
    kegiatan: 'Revitalisasi Pojok Baca Kelas & Program 15 Menit Membaca Nyaring',
    indikator: '100% kelas memiliki pojok baca aktif dan jurnal literasi',
    jadwal: 'Sepanjang Tahun (Triwulan 1–4)',
    penanggungJawab: 'Kepala Perpustakaan',
  },
  {
    id: 'rkt-3',
    akarMasalah: 'D.1 Kualitas Pembelajaran (Skor 68.0)',
    kegiatan: 'IHT Penyusunan Modul Ajar Berdiferensiasi & Asesmen Formatif',
    indikator: 'Seluruh guru menyusun modul ajar sesuai kebutuhan belajar murid',
    jadwal: 'Triwulan 1 (Jul–Sep)',
    penanggungJawab: 'Ketua Kombel Sekolah',
  },
  {
    id: 'rkt-4',
    akarMasalah: 'D.4 Iklim Keamanan Sekolah',
    kegiatan: 'Sosialisasi Pencegahan Perundungan & Penguatan Peran TPPK',
    indikator: 'Terlaksananya deklarasi anti-perundungan & layanan konseling',
    jadwal: 'Triwulan 2 (Okt–Des)',
    penanggungJawab: 'Wakasek Kesiswaan',
  },
]

export const DEFAULT_RKAS: ItemRkas[] = [
  {
    id: 'rkas-1',
    komponen: 'Pengembangan Perpustakaan',
    uraian: 'Pengadaan Buku Pengayaan Literasi & Numerasi Kurikulum Merdeka',
    volume: 120,
    satuan: 'Eksemplar',
    hargaSatuan: 85000,
  },
  {
    id: 'rkas-2',
    komponen: 'Pengembangan Profesi Guru (PTK)',
    uraian: 'In-House Training (IHT) Pembelajaran Berdiferensiasi & Numerasi',
    volume: 2,
    satuan: 'Kegiatan',
    hargaSatuan: 6500000,
  },
  {
    id: 'rkas-3',
    komponen: 'Kegiatan Pembelajaran & Ekstrakurikuler',
    uraian: 'Pelaksanaan Projek Penguatan Profil Pelajar Pancasila (P5) & Gelar Karya',
    volume: 2,
    satuan: 'Semester',
    hargaSatuan: 12000000,
  },
  {
    id: 'rkas-4',
    komponen: 'Asesmen & Evaluasi Pembelajaran',
    uraian: 'Penyelenggaraan ANBK, ASAS Ganjil, dan ASAT Genap',
    volume: 3,
    satuan: 'Kegiatan',
    hargaSatuan: 8500000,
  },
  {
    id: 'rkas-5',
    komponen: 'Penyediaan Alat Multimedia',
    uraian: 'Pengadaan Perangkat Proyektor & Alat Peraga Matematika Interaktif',
    volume: 4,
    satuan: 'Unit',
    hargaSatuan: 6250000,
  },
  {
    id: 'rkas-6',
    komponen: 'Pemeliharaan Sarpras Sekolah',
    uraian: 'Pemeliharaan Ruang Kelas, Pojok Baca, dan Sanitasi Sekolah',
    volume: 1,
    satuan: 'Paket',
    hargaSatuan: 18500000,
  },
  {
    id: 'rkas-7',
    komponen: 'Administrasi Kegiatan Sekolah',
    uraian: 'Penyusunan Dokumen KOSP, RKJM, RKT, ATK & Langganan Internet',
    volume: 12,
    satuan: 'Bulan',
    hargaSatuan: 2200000,
  },
]

export function getCapaian(skor: number): CapaianLabel {
  if (skor < 60) return 'Kurang'
  if (skor < 80) return 'Sedang'
  return 'Baik'
}

export function getEffectiveCapaian(
  ind: Pick<IndikatorPbd, 'skor' | 'capaianResmi'>
): CapaianLabel {
  return ind.capaianResmi ?? getCapaian(ind.skor)
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.round(Math.min(100, Math.max(0, value)) * 100) / 100
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0
  const sign = safe < 0 ? '-' : ''
  const formatted = Math.abs(safe).toLocaleString('id-ID')
  return `${sign}Rp ${formatted}`
}

export function calcRkasSummary(paguBos: number, items: ItemRkas[]) {
  const totalBelanja = items.reduce((sum, item) => sum + item.volume * item.hargaSatuan, 0)
  const sisaSaldo = paguBos - totalBelanja
  const persenSerapan = paguBos > 0 ? Math.round((totalBelanja / paguBos) * 100) : 0
  return {
    totalBelanja,
    sisaSaldo,
    persenSerapan,
    overBudget: sisaSaldo < 0,
  }
}

export function calcEffectiveDays(tahunAjaran: string, agenda: AgendaKalender[]) {
  const startYear = getStartYear(tahunAjaran)
  const liburDates = new Set(agenda.filter((a) => a.jenis === 'libur').map((a) => a.tanggal))
  // Standard academic year school-week estimate excluding Sundays, semester breaks, and marked holidays
  let hariEfektif = 0
  const start = new Date(Date.UTC(startYear, 6, 13)) // 13 Juli
  const end = new Date(Date.UTC(startYear + 1, 5, 19)) // 19 Juni
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.getUTCDay()
    const month = d.getUTCMonth()
    const date = d.getUTCDate()
    const iso = d.toISOString().slice(0, 10)
    // Skip Sunday & Saturday (5-day school week) and standard semester break (20 Dec - 3 Jan)
    const isWeekend = day === 0 || day === 6
    const isSemesterBreak = (month === 11 && date >= 20) || (month === 0 && date <= 3)
    if (!isWeekend && !isSemesterBreak && !liburDates.has(iso)) {
      hariEfektif++
    }
  }
  const pekanEfektif = Math.round(hariEfektif / 5)
  return { hariEfektif, pekanEfektif }
}

export function buildKospBab1(school: SchoolIdentity, indikator: IndikatorPbd[]): string {
  const baik = indikator.filter((i) => getEffectiveCapaian(i) === 'Baik')
  const benahi = indikator.filter((i) => getEffectiveCapaian(i) !== 'Baik')
  const alamatText = school.alamat.trim() || 'lingkungan satuan pendidikan setempat'
  const dinasText = school.dinasPendidikan.trim() || 'Dinas Pendidikan setempat'

  const kekuatanText =
    baik.length > 0
      ? baik.map((i) => `${i.nama} (skor ${i.skor})`).join(', ')
      : 'seluruh indikator sedang dalam tahap penguatan berkelanjutan'

  const fokusText =
    benahi.length > 0
      ? `Adapun fokus pembenahan kurikulum dan pembelajaran diarahkan pada penguatan ${benahi
          .map((i) => `${i.nama} (skor ${i.skor})`)
          .join(', ')} melalui strategi pembelajaran berdiferensiasi dan penguatan Komunitas Belajar.`
      : 'Seluruh indikator prioritas telah mencapai kategori Baik; sekolah berfokus pada pengayaan inovasi pembelajaran dan konsistensi mutu.'

  return `${school.namaSekolah} (NPSN: ${school.npsn}) merupakan satuan pendidikan jenjang ${school.jenjang} yang beralamat di ${alamatText} di bawah binaan ${dinasText}. Berdasarkan analisis Rapor Pendidikan Tahun Ajaran ${school.tahunAjaran}, kekuatan utama satuan pendidikan terletak pada indikator ${kekuatanText}. ${fokusText}`
}

function inferKomponenBos(arkasText: string, fallback: string): string {
  const t = arkasText.toLowerCase()
  if (t.includes('perpustakaan') || t.includes('buku')) return 'Pengembangan Perpustakaan'
  if (t.includes('kompetensi guru') || t.includes('kompetensi pendidik') || t.includes('pelatihan') || t.includes('kelompok belajar')) {
    return 'Pengembangan Profesi Guru (PTK)'
  }
  if (t.includes('asesmen') || t.includes('soal') || t.includes('supervisi')) {
    return 'Asesmen & Evaluasi Pembelajaran'
  }
  if (t.includes('perencanaan') || t.includes('kurikulum') || t.includes('visi misi')) {
    return 'Administrasi Kegiatan Sekolah'
  }
  if (t.includes('media pembelajaran')) return 'Penyediaan Alat Multimedia'
  if (t.includes('karakter') || t.includes('ekstrakurikuler') || t.includes('perundungan') || t.includes('kekerasan') || t.includes('ramah anak')) {
    return 'Kegiatan Pembelajaran & Ekstrakurikuler'
  }
  return fallback
}

export function generatePbdSync(
  indikator: IndikatorPbd[],
  rkjm: ProgramRkjm[],
  rkt: KegiatanRkt[],
  rkas: ItemRkas[],
  rekomendasiPrioritas: RekomendasiPrioritasItem[] = []
) {
  let addedRkjm = 0
  let addedRkt = 0
  let addedRkas = 0

  const nextRkjm = [...rkjm]
  const nextRkt = [...rkt]
  const nextRkas = [...rkas]
  const indByCode = new Map(indikator.map((i) => [i.kode, i]))

  // If official Kemendikdasmen Rekomendasi Prioritas rows exist, sync directly from them
  if (rekomendasiPrioritas.length > 0) {
    const uniqueCodes = new Set<string>()
    for (const rec of rekomendasiPrioritas) {
      const ind = indByCode.get(rec.kodeIdentifikasi)
      uniqueCodes.add(rec.kodeIdentifikasi)

      const akarLabel = `${rec.identifikasi} → ${rec.akarLevel2 || rec.akarLevel1}`
      if (!nextRkt.some((r) => r.akarMasalah === akarLabel || r.kegiatan === rec.kegiatanBenahi)) {
        nextRkt.push({
          id: `rkt-pbd-${rec.id}`,
          akarMasalah: akarLabel,
          kegiatan: rec.kegiatanBenahi,
          indikator: `Peningkatan capaian ${rec.identifikasi} (${rec.akarLevel2 || rec.akarLevel1})`,
          jadwal: rec.capaian.toLowerCase().startsWith('kurang')
            ? 'Triwulan 1 (Jul–Sep)'
            : 'Triwulan 2 (Okt–Des)',
          penanggungJawab: ind?.penanggungJawab ?? 'Wakasek Kurikulum',
        })
        addedRkt++
      }

      const arkasUraian = rec.kegiatanArkas[0]
      if (arkasUraian && !nextRkas.some((r) => r.uraian.toLowerCase() === arkasUraian.toLowerCase())) {
        nextRkas.push({
          id: `rkas-pbd-${rec.id}`,
          komponen: inferKomponenBos(arkasUraian, ind?.komponenBos ?? 'Kegiatan Pembelajaran & Ekstrakurikuler'),
          uraian: arkasUraian,
          volume: 1,
          satuan: 'Kegiatan',
          hargaSatuan: ind?.estimasiBiaya ?? 7500000,
        })
        addedRkas++
      }
    }

    for (const kode of uniqueCodes) {
      const ind = indByCode.get(kode)
      if (!ind) continue
      if (!nextRkjm.some((r) => r.program.includes(kode) || r.program.toLowerCase().includes(ind.nama.toLowerCase()))) {
        nextRkjm.push({
          id: `rkjm-sync-${kode}`,
          standar: ind.standarSnp,
          program: `Penguatan ${ind.nama} Berbasis PBD (${kode})`,
          target: `Capaian ${ind.nama} meningkat ke kategori Baik`,
          tahun: [true, true, true, false],
        })
        addedRkjm++
      }
    }

    return {
      rkjm: nextRkjm,
      rkt: nextRkt,
      rkas: nextRkas,
      summary: { prioritasCount: rekomendasiPrioritas.length, addedRkjm, addedRkt, addedRkas },
    }
  }

  const prioritas = indikator.filter((i) => getEffectiveCapaian(i) !== 'Baik')

  for (const ind of prioritas) {
    const labelAkar = `${ind.kode} ${ind.nama} (Skor ${ind.skor})`
    const rkjmProgram = `Penguatan ${ind.nama} Berbasis PBD (${ind.kode})`

    if (!nextRkjm.some((r) => r.program.includes(ind.kode) || r.program.toLowerCase().includes(ind.nama.toLowerCase()))) {
      nextRkjm.push({
        id: `rkjm-sync-${ind.kode}`,
        standar: ind.standarSnp,
        program: rkjmProgram,
        target: `Skor ${ind.nama} mencapai ≥ 80 (Kategori Baik)`,
        tahun: [true, true, true, false],
      })
      addedRkjm++
    }

    if (!nextRkt.some((r) => r.akarMasalah.startsWith(ind.kode))) {
      nextRkt.push({
        id: `rkt-sync-${ind.kode}`,
        akarMasalah: labelAkar,
        kegiatan: ind.rekomendasi,
        indikator: `Kenaikan skor ${ind.nama} menuju kategori Baik (≥ 80)`,
        jadwal: ind.skor < 60 ? 'Triwulan 1 (Jul–Sep)' : 'Triwulan 2 (Okt–Des)',
        penanggungJawab: ind.penanggungJawab,
      })
      addedRkt++
    }

    if (!nextRkas.some((r) => r.uraian.toLowerCase().includes(ind.nama.toLowerCase()))) {
      nextRkas.push({
        id: `rkas-sync-${ind.kode}`,
        komponen: ind.komponenBos,
        uraian: `Program Benahi ${ind.nama} (${ind.kode})`,
        volume: 1,
        satuan: 'Paket',
        hargaSatuan: ind.estimasiBiaya,
      })
      addedRkas++
    }
  }

  return {
    rkjm: nextRkjm,
    rkt: nextRkt,
    rkas: nextRkas,
    summary: { prioritasCount: prioritas.length, addedRkjm, addedRkt, addedRkas },
  }
}

export function parseRaporCsv(csvText: string, current: IndikatorPbd[]) {
  return parseRaporCsvText(csvText, current)
}

export function createInitialState(school: SchoolIdentity = DEMO_SCHOOL, isLoggedIn = false): AppState {
  const indikator = DEFAULT_INDIKATOR.map((i) => ({ ...i }))
  return {
    isLoggedIn,
    school: { ...school },
    indikator,
    rekomendasiPrioritas: [],
    raporMeta: null,
    agenda: createDefaultAgenda(school.tahunAjaran),
    rkjm: DEFAULT_RKJM.map((r) => ({ ...r, tahun: [...r.tahun] as [boolean, boolean, boolean, boolean] })),
    rkt: DEFAULT_RKT.map((r) => ({ ...r })),
    paguBos: 180000000,
    rkas: DEFAULT_RKAS.map((r) => ({ ...r })),
    kosp: {
      bab1: buildKospBab1(school, indikator),
      bab1Custom: false,
      visi: 'Terwujudnya Peserta Didik yang Berakhlak Mulia, Bernalar Kritis, Unggul dalam Literasi-Numerasi, serta Berwawasan Kebinekaan Global.',
      misi: [
        '1. Menanamkan nilai-nilai keimanan, ketakwaan, dan akhlak mulia dalam budaya sekolah sehari-hari.',
        '2. Menyelenggarakan pembelajaran aktif, interaktif, dan berdiferensiasi untuk meningkatkan capaian literasi dan numerasi.',
        '3. Mengembangkan ekosistem sekolah yang aman, inklusif, ramah anak, dan bebas perundungan.',
        '4. Mengoptimalkan Komunitas Belajar (Kombel) guru untuk inovasi pembelajaran berbasis teknologi.',
      ].join('\n'),
      tujuan: [
        '1. Meningkatkan capaian indikator literasi dan numerasi pada Rapor Pendidikan ke kategori Baik (≥ 80).',
        '2. Terlaksananya Projek Penguatan Profil Pelajar Pancasila (P5) secara optimal di setiap fase.',
        '3. Terwujudnya tata kelola sekolah yang transparan dan akuntabel melalui Perencanaan Berbasis Data (PBD).',
      ].join('\n'),
      bab34: [
        'Struktur Kurikulum mengacu pada Kurikulum Merdeka yang terdiri atas:',
        '1. Pembelajaran Intrakurikuler yang dirancang berbasis capaian pembelajaran (CP) per fase dengan alokasi waktu sesuai struktur nasional.',
        '2. Kokurikuler melalui Projek Penguatan Profil Pelajar Pancasila (P5) dengan alokasi 20–25% dari total JP per tahun.',
        '3. Ekstrakurikuler wajib dan pilihan untuk mengembangkan minat, bakat, serta kepemimpinan peserta didik.',
      ].join('\n'),
      bab5: [
        'Pendampingan dan evaluasi pelaksanaan KOSP dilaksanakan secara berkala melalui:',
        '1. Supervisi Akademik dan Klinis oleh Kepala Sekolah setiap semester.',
        '2. Refleksi pembelajaran bulanan melalui Komunitas Belajar (Kombel) sekolah.',
        '3. Evaluasi tahunan KOSP berdasarkan hasil Rapor Pendidikan dan umpan balik warga sekolah.',
      ].join('\n'),
    },
  }
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return createInitialState()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const parsed = JSON.parse(raw) as Partial<AppState>
    if (!parsed || typeof parsed !== 'object' || !parsed.school || !Array.isArray(parsed.indikator)) {
      return createInitialState()
    }
    const base = createInitialState(parsed.school, Boolean(parsed.isLoggedIn))
    return {
      ...base,
      ...parsed,
      school: { ...base.school, ...parsed.school },
      kosp: { ...base.kosp, ...(parsed.kosp ?? {}) },
    }
  } catch {
    return createInitialState()
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors gracefully
  }
}
