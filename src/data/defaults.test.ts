import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildKospBab1,
  calcEffectiveDays,
  calcRkasSummary,
  clampScore,
  createDefaultAgenda,
  DEFAULT_INDIKATOR,
  DEMO_SCHOOL,
  formatRupiah,
  generatePbdSync,
  getCapaian,
  getEffectiveCapaian,
  parseRaporCsv,
} from './defaults.ts'
import { parseRaporRows } from './raporParser.ts'

test('getCapaian & clampScore handle boundary values', () => {
  assert.equal(getCapaian(59.9), 'Kurang')
  assert.equal(getCapaian(60), 'Sedang')
  assert.equal(getCapaian(79.9), 'Sedang')
  assert.equal(getCapaian(80), 'Baik')
  assert.equal(clampScore(-10), 0)
  assert.equal(clampScore(120), 100)
  assert.equal(clampScore(Number.NaN), 0)
  assert.equal(clampScore(73.68), 73.68)
})

test('calcRkasSummary calculates budget totals and detects over-budget', () => {
  const normal = calcRkasSummary(100_000_000, [
    { id: '1', komponen: 'A', uraian: 'B', volume: 2, satuan: 'Unit', hargaSatuan: 25_000_000 },
  ])
  assert.equal(normal.totalBelanja, 50_000_000)
  assert.equal(normal.sisaSaldo, 50_000_000)
  assert.equal(normal.persenSerapan, 50)
  assert.equal(normal.overBudget, false)

  const over = calcRkasSummary(10_000_000, [
    { id: '1', komponen: 'A', uraian: 'B', volume: 3, satuan: 'Unit', hargaSatuan: 5_000_000 },
  ])
  assert.equal(over.sisaSaldo, -5_000_000)
  assert.equal(over.overBudget, true)
  assert.equal(formatRupiah(-5_000_000), '-Rp 5.000.000')
})

test('parseRaporCsv handles official Kemendikdasmen multiline CSV and Rekomendasi Prioritas', () => {
  const officialCsv = `LAPORAN RAPOR PENDIDIKAN SMP NEGERI 18 MUKOMUKO TAHUN 2026,,,,,,,,,
"- Catatan",,,,,,,,,Laporan diperbarui 31 Okt 2026
No,"Indikator
",Capaian,Skor Rapor 2026,Definisi Capaian,Perubahan Skor dari Tahun 2025,Skor Rapor 2025,Peringkat di Kab/Kota,Peringkat secara Nasional,Sumber Data
A.1,"Kemampuan Literasi
Persentase murid berdasarkan kemampuan.","Sedang (73,68% murid sudah mencapai kompetensi minimum)","73,68%",40% - 75% murid telah mencapai kompetensi minimum.,"Naik 23,68",50%,Peringkat menengah bawah (61-80%),Peringkat menengah (41-60%),Asesmen Nasional 2026
A.1.skor,"Kemampuan Literasi Nilai rerata",,"70,16",,"Naik 9,21","60,95",,,Asesmen Nasional 2026
A.2,"Kemampuan Numerasi
Persentase murid.","Sedang (63,16% murid sudah mencapai kompetensi minimum)","63,16%",40% - 75% murid telah mencapai kompetensi minimum.,"Naik 13,16",50%,Peringkat menengah bawah (61-80%),Peringkat menengah bawah (61-80%),Asesmen Nasional 2026
A.3,"Karakter
Nilai rerata karakter.",Sedang,"51,14",Kecenderungan murid.,Tidak Tersedia,"55,12",Peringkat bawah (81-100%),Peringkat menengah bawah (61-80%),Asesmen Nasional 2026
D.1,"Kualitas Pembelajaran
Nilai rerata.",Baik,"61,77",Pembelajaran optimal.,Tidak Tersedia,"65,45",Peringkat atas (1-20%),Peringkat menengah atas (21-40%),Asesmen Nasional 2026
D.4,"Iklim Keamanan Satuan Pendidikan
Nilai komposit.",Sedang,"65,43",Mulai mengembangkan iklim keamanan.,"Turun 5,92","71,35",Peringkat menengah (41-60%),Peringkat menengah (41-60%),Asesmen Nasional 2026
D.8,"Iklim Kebinekaan
Nilai rerata.",Baik,"65,97",Menjunjung tinggi toleransi.,"Turun 2,85","68,82",Peringkat menengah (41-60%),Peringkat menengah (41-60%),Asesmen Nasional 2026
REKOMENDASI PRIORITAS PBD SMP NEGERI 18 MUKOMUKO TAHUN 2026,,,,,,,,,
No,Identifikasi,Capaian,Skor,Level 1,Level 2,Kegiatan Benahi,Inspirasi,Tautan,Kegiatan ARKAS
1,A.3 Karakter,Sedang,"51,14",A.3 Karakter,A.3.14 Komunikasi,"Kemampuan memahami dan menyampaikan pesan secara jelas.","1. Penguatan komunikasi murid.",https://cerdasberkarakter.kemendikdasmen.go.id/gerakan7kebiasaan/#panduan\\,"Kegiatan BOS Reguler

- Penguatan pendidikan karakter dan penumbuhan budi pekerti
- Pengembangan kegiatan pelibatan orang tua/wali/keluarga di pembelajaran"
2,A.2 Kemampuan Numerasi,"Sedang (63,16%)","63,16%",A.2 Kemampuan numerasi,A.2.4 Kompetensi pada Domain Data dan Ketidakpastian,"Kemampuan untuk memahami data dan ketidakpastian.","1. Belajar domain data.",https://guru.kemendikdasmen.go.id/pelatihan-mandiri/topik/64,"Kegiatan BOS Reguler

- Peningkatan kompetensi Guru untuk memperkuat numerasi
- Pengembangan kegiatan literasi dan numerasi"
LEMBAR RENCANA KERJA JANGKA PENDEK (RKJP),,,,,
,[CONTOH] Kemampuan Literasi,[CONTOH] Teks sastra,[CONTOH] Benahi,[CONTOH] Diskusi,[CONTOH] Ya`

  const res = parseRaporCsv(officialCsv, DEFAULT_INDIKATOR)
  assert.equal(res.meta.namaSekolah, 'SMP NEGERI 18 MUKOMUKO')
  assert.equal(res.meta.tahun, '2026')
  assert.equal(res.meta.diperbarui, '31 Okt 2026')
  assert.equal(res.updatedCount, 6)

  const a1 = res.indikator.find((i) => i.kode === 'A.1')!
  const a3 = res.indikator.find((i) => i.kode === 'A.3')!
  const d1 = res.indikator.find((i) => i.kode === 'D.1')!

  assert.equal(a1.skor, 73.68)
  assert.equal(getEffectiveCapaian(a1), 'Sedang')
  assert.equal(a1.perubahanSkor, 'Naik 23,68')

  assert.equal(a3.skor, 51.14)
  assert.equal(getEffectiveCapaian(a3), 'Sedang') // official label preserved!
  assert.ok(a3.refleksi.includes('A.3.14 Komunikasi'))

  assert.equal(d1.skor, 61.77)
  assert.equal(getEffectiveCapaian(d1), 'Baik') // official label preserved!

  assert.equal(res.rekomendasiPrioritas.length, 2)
  assert.equal(
    res.rekomendasiPrioritas[0].tautanReferensi,
    'https://cerdasberkarakter.kemendikdasmen.go.id/gerakan7kebiasaan/#panduan'
  )
  assert.deepEqual(res.rekomendasiPrioritas[0].kegiatanArkas, [
    'Penguatan pendidikan karakter dan penumbuhan budi pekerti',
    'Pengembangan kegiatan pelibatan orang tua/wali/keluarga di pembelajaran',
  ])

  // Sync uses official Rekomendasi Prioritas + ARKAS activity
  const synced = generatePbdSync(res.indikator, [], [], [], res.rekomendasiPrioritas)
  assert.equal(synced.summary.addedRkt, 2)
  assert.equal(synced.summary.addedRkas, 2)
  assert.equal(synced.rkas[0].uraian, 'Penguatan pendidikan karakter dan penumbuhan budi pekerti')
})

test('parseRaporRows scales Excel 0..1 percentage floats for A.1 and A.2', () => {
  const rows = [
    ['LAPORAN RAPOR PENDIDIKAN SMPN 1 TEST TAHUN 2026'],
    ['A.1', 'Kemampuan Literasi', 'Sedang (73,68% murid)', 0.7368, 'Definisi A.1', 'Naik 10'],
    ['A.2', 'Kemampuan Numerasi', 'Sedang (63,16% murid)', 0.6316, 'Definisi A.2', 'Naik 5'],
  ]
  const res = parseRaporRows(rows, DEFAULT_INDIKATOR, 'rapor.xlsx')
  assert.equal(res.indikator.find((i) => i.kode === 'A.1')?.skor, 73.68)
  assert.equal(res.indikator.find((i) => i.kode === 'A.2')?.skor, 63.16)
})

test('generatePbdSync fallback works without Rekomendasi Prioritas without duplicating', () => {
  const first = generatePbdSync(DEFAULT_INDIKATOR, [], [], [])
  assert.equal(first.summary.prioritasCount, 3)
  assert.equal(first.summary.addedRkjm, 3)
  assert.equal(first.summary.addedRkt, 3)
  assert.equal(first.summary.addedRkas, 3)

  const second = generatePbdSync(DEFAULT_INDIKATOR, first.rkjm, first.rkt, first.rkas)
  assert.equal(second.summary.addedRkjm, 0)
  assert.equal(second.summary.addedRkt, 0)
  assert.equal(second.summary.addedRkas, 0)
})

test('calcEffectiveDays & buildKospBab1 produce valid outputs', () => {
  const hes = calcEffectiveDays('2026/2027', createDefaultAgenda('2026/2027'))
  assert.ok(hes.hariEfektif > 200 && hes.hariEfektif < 260)
  assert.ok(hes.pekanEfektif >= 36 && hes.pekanEfektif <= 52)

  const bab1 = buildKospBab1(DEMO_SCHOOL, DEFAULT_INDIKATOR)
  assert.ok(bab1.includes(DEMO_SCHOOL.namaSekolah))
  assert.ok(bab1.includes('Kemampuan Numerasi'))
})
