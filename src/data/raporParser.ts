import type {
  CapaianLabel,
  IndikatorPbd,
  RaporImportMeta,
  RekomendasiPrioritasItem,
} from '../types.ts'

export interface ParsedRaporResult {
  indikator: IndikatorPbd[]
  rekomendasiPrioritas: RekomendasiPrioritasItem[]
  meta: RaporImportMeta
  updatedCount: number
}

const CORE_CODES = new Set(['A.1', 'A.2', 'A.3', 'D.1', 'D.4', 'D.8'])

export function parseCsvTable(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, '')
  // Detect delimiter from header/non-quoted sample
  let commaCount = 0
  let semiCount = 0
  let inQuotesSample = false
  for (let i = 0; i < Math.min(clean.length, 4000); i++) {
    const ch = clean[i]
    if (ch === '"') inQuotesSample = !inQuotesSample
    else if (!inQuotesSample) {
      if (ch === ',') commaCount++
      else if (ch === ';') semiCount++
    }
  }
  const delimiter = semiCount > commaCount ? ';' : ','

  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        cell += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === delimiter) {
      row.push(cell)
      cell = ''
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else if (ch === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else {
      cell += ch
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }

  return rows
}

function parseCapaianLabel(raw: string): CapaianLabel | undefined {
  const normalized = raw.trim().toLowerCase()
  if (!normalized || normalized.includes('tidak tersedia')) return undefined
  if (normalized.startsWith('kurang')) return 'Kurang'
  if (normalized.startsWith('sedang')) return 'Sedang'
  if (normalized.startsWith('baik')) return 'Baik'
  return undefined
}

function parseScoreValue(raw: unknown, isPercentageHint: boolean): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    // Excel percentage cells often decode as 0..1 floats (e.g. 0.7368 -> 73.68%)
    const scaled = isPercentageHint && raw > 0 && raw <= 1 ? raw * 100 : raw
    return Math.round(Math.min(100, Math.max(0, scaled)) * 100) / 100
  }
  const str = String(raw ?? '').trim()
  if (!str || /tidak tersedia/i.test(str)) return null
  const hasPercent = str.includes('%')
  const cleaned = str.replace(/%/g, '').replace(/\s+/g, '').replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null
  const num = Number(cleaned)
  if (!Number.isFinite(num)) return null
  const scaled = !hasPercent && isPercentageHint && num > 0 && num <= 1 ? num * 100 : num
  return Math.round(Math.min(100, Math.max(0, scaled)) * 100) / 100
}

function parseArkasList(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^kegiatan\s+bos(p)?\s+reguler$/i.test(line))
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
}

function sanitizeUrl(raw: string): string {
  const match = raw.trim().match(/https?:\/\/[^\s\\]+/i)
  return match ? match[0].replace(/[\\.,;]+$/, '') : ''
}

function cleanChangeText(raw: string): string | undefined {
  const t = raw.trim()
  if (!t || /^tidak tersedia/i.test(t)) return undefined
  return t
}

export function parseRaporRows(
  rows: (string | number | boolean | Date | null | undefined)[][],
  currentIndikator: IndikatorPbd[],
  fileName: string
): ParsedRaporResult {
  type Section = 'unknown' | 'laporan' | 'rekomendasi-keseluruhan' | 'rekomendasi-prioritas' | 'other'
  let section: Section = 'unknown'

  let namaSekolah: string | undefined
  let tahun: string | undefined
  let diperbarui: string | undefined
  let totalIndikatorDibaca = 0

  const laporanMap = new Map<
    string,
    {
      skor: number
      capaianResmi?: CapaianLabel
      definisi?: string
      perubahanSkor?: string
      peringkatKab?: string
      peringkatNasional?: string
    }
  >()

  const prioritasList: RekomendasiPrioritasItem[] = []
  const keseluruhanList: RekomendasiPrioritasItem[] = []

  for (const rawRow of rows) {
    const cells = rawRow.map((c) => (c == null ? '' : String(c).trim()))
    if (cells.every((c) => !c)) continue

    const first = cells[0] ?? ''

    // Detect metadata & section transitions
    const laporanTitle = first.match(/^LAPORAN RAPOR PENDIDIKAN\s+(.+?)\s+TAHUN\s+(\d{4})/i)
    if (laporanTitle) {
      namaSekolah = laporanTitle[1].trim()
      tahun = laporanTitle[2].trim()
      section = 'laporan'
      continue
    }

    const rekPriorTitle = first.match(/^REKOMENDASI PRIORITAS PBD\s+(.+?)\s+TAHUN\s+(\d{4})/i)
    if (rekPriorTitle || /^REKOMENDASI PRIORITAS/i.test(first)) {
      if (rekPriorTitle) {
        namaSekolah = namaSekolah ?? rekPriorTitle[1].trim()
        tahun = tahun ?? rekPriorTitle[2].trim()
      }
      section = 'rekomendasi-prioritas'
      continue
    }

    const rekAllTitle = first.match(/^REKOMENDASI KESELURUHAN PBD\s+(.+?)\s+TAHUN\s+(\d{4})/i)
    if (rekAllTitle || /^REKOMENDASI KESELURUHAN/i.test(first)) {
      if (rekAllTitle) {
        namaSekolah = namaSekolah ?? rekAllTitle[1].trim()
        tahun = tahun ?? rekAllTitle[2].trim()
      }
      section = 'rekomendasi-keseluruhan'
      continue
    }

    if (/^LEMBAR (RENCANA KERJA|KERJA RANCANGAN)/i.test(first)) {
      section = 'other'
      continue
    }

    for (const c of cells) {
      const upd = c.match(/Laporan diperbarui\s+(.+)/i)
      if (upd) diperbarui = upd[1].trim()
    }

    // Parse Laporan Rapor Pendidikan rows (also works for simple CSVs without title banner)
    if (section === 'laporan' || section === 'unknown') {
      const exactCode = first.toUpperCase()
      const isTopLevelCode = /^[A-E]\.\d+$/.test(exactCode)

      if (isTopLevelCode) {
        const capaianCell = cells[2] ?? ''
        const isPercentHint =
          exactCode === 'A.1' || exactCode === 'A.2' || capaianCell.includes('%')

        // Official Kemendikdasmen layout has score in col 3; simple 3-col CSV has score in col 2
        let parsedScore = parseScoreValue(rawRow[3], isPercentHint)
        let capaianResmi = parseCapaianLabel(capaianCell)
        let definisi = cells[4] || undefined
        let perubahanSkor = cleanChangeText(cells[5] ?? '')
        let peringkatKab = cleanChangeText(cells[7] ?? '')
        let peringkatNasional = cleanChangeText(cells[8] ?? '')

        if (parsedScore === null) {
          parsedScore = parseScoreValue(rawRow[2], isPercentHint)
          capaianResmi = undefined
          definisi = undefined
          perubahanSkor = undefined
          peringkatKab = undefined
          peringkatNasional = undefined
        }

        if (parsedScore !== null) {
          totalIndikatorDibaca++
          if (CORE_CODES.has(exactCode)) {
            laporanMap.set(exactCode, {
              skor: parsedScore,
              capaianResmi,
              definisi,
              perubahanSkor,
              peringkatKab,
              peringkatNasional,
            })
          }
        }
      }
    }

    // Parse Rekomendasi Prioritas / Keseluruhan rows
    if (section === 'rekomendasi-prioritas' || section === 'rekomendasi-keseluruhan') {
      if (!/^\d+$/.test(first)) continue
      const identifikasi = cells[1] ?? ''
      const codeMatch = identifikasi.match(/^([A-E]\.\d+)/i)
      if (!codeMatch) continue

      const item: RekomendasiPrioritasItem = {
        id: `${section}-${first}-${codeMatch[1].toUpperCase()}`,
        kodeIdentifikasi: codeMatch[1].toUpperCase(),
        identifikasi,
        capaian: cells[2] ?? '',
        skor: cells[3] ?? '',
        akarLevel1: cells[4] ?? '',
        akarLevel2: cells[5] ?? '',
        kegiatanBenahi: cells[6] ?? '',
        inspirasi: cells[7] ?? '',
        tautanReferensi: sanitizeUrl(cells[8] ?? ''),
        kegiatanArkas: parseArkasList(cells[9] ?? ''),
      }

      if (section === 'rekomendasi-prioritas') {
        prioritasList.push(item)
      } else {
        keseluruhanList.push(item)
      }
    }
  }

  // Use Rekomendasi Prioritas if available; otherwise take top 6 unique from Rekomendasi Keseluruhan
  const rekomendasiPrioritas =
    prioritasList.length > 0 ? prioritasList : keseluruhanList.slice(0, 6)

  // Group priority recommendations by indicator code so Matriks IRB reflects official Akar Masalah & Benahi
  const recsByCode = new Map<string, RekomendasiPrioritasItem[]>()
  for (const rec of rekomendasiPrioritas) {
    const list = recsByCode.get(rec.kodeIdentifikasi) ?? []
    list.push(rec)
    recsByCode.set(rec.kodeIdentifikasi, list)
  }

  let updatedCount = 0
  const indikator = currentIndikator.map((ind) => {
    const found = laporanMap.get(ind.kode)
    const recs = recsByCode.get(ind.kode)
    if (!found && !recs) return ind

    updatedCount++
    const akarText =
      recs && recs.length > 0
        ? `Akar masalah prioritas: ${recs
            .map((r) => r.akarLevel2 || r.akarLevel1)
            .filter(Boolean)
            .join('; ')}.`
        : found?.definisi || ind.refleksi

    const benahiText =
      recs && recs.length > 0
        ? recs
            .map((r) => r.kegiatanBenahi)
            .filter(Boolean)
            .join(' ')
        : ind.rekomendasi

    return {
      ...ind,
      skor: found ? found.skor : ind.skor,
      capaianResmi: found ? found.capaianResmi : ind.capaianResmi,
      perubahanSkor: found ? found.perubahanSkor : ind.perubahanSkor,
      peringkatKab: found ? found.peringkatKab : ind.peringkatKab,
      peringkatNasional: found ? found.peringkatNasional : ind.peringkatNasional,
      refleksi: akarText,
      rekomendasi: benahiText,
    }
  })

  return {
    indikator,
    rekomendasiPrioritas,
    updatedCount,
    meta: {
      fileName,
      namaSekolah,
      tahun,
      diperbarui,
      totalIndikatorDibaca,
      totalRekomendasiPrioritas: rekomendasiPrioritas.length,
    },
  }
}

export function parseRaporCsvText(
  csvText: string,
  currentIndikator: IndikatorPbd[],
  fileName = 'rapor-pendidikan.csv'
): ParsedRaporResult {
  const rows = parseCsvTable(csvText)
  return parseRaporRows(rows, currentIndikator, fileName)
}
