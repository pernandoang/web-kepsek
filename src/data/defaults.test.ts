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
  parseRaporCsv,
} from './defaults.ts'

test('getCapaian & clampScore handle boundary values', () => {
  assert.equal(getCapaian(59.9), 'Kurang')
  assert.equal(getCapaian(60), 'Sedang')
  assert.equal(getCapaian(79.9), 'Sedang')
  assert.equal(getCapaian(80), 'Baik')
  assert.equal(clampScore(-10), 0)
  assert.equal(clampScore(120), 100)
  assert.equal(clampScore(Number.NaN), 0)
  assert.equal(clampScore(64.56), 64.6)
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

test('parseRaporCsv parses comma/semicolon rows and decimal commas', () => {
  const csv = [
    'Kode;Indikator;Skor',
    'A.1;Kemampuan Literasi;72,5',
    'A.2,Kemampuan Numerasi,88.4',
    'INVALID,Row,abc',
  ].join('\n')
  const { indikator, updatedCount } = parseRaporCsv(csv, DEFAULT_INDIKATOR)
  assert.equal(updatedCount, 2)
  assert.equal(indikator.find((i) => i.kode === 'A.1')?.skor, 72.5)
  assert.equal(indikator.find((i) => i.kode === 'A.2')?.skor, 88.4)
})

test('generatePbdSync adds missing priority items without duplicating', () => {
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
