import readXlsxFile from 'read-excel-file/browser'
import type { IndikatorPbd } from '../types.ts'
import { parseRaporCsvText, parseRaporRows, type ParsedRaporResult } from './raporParser.ts'

export async function parseRaporFile(
  file: File,
  currentIndikator: IndikatorPbd[]
): Promise<ParsedRaporResult> {
  const ext = file.name.split('.').pop()?.toLowerCase()

  if (ext === 'xlsx') {
    const sheets = await readXlsxFile(file)
    const combinedRows: (string | number | boolean | Date | null | undefined)[][] = []

    for (const s of sheets) {
      const sheetName = s.sheet.toLowerCase()
      // Hint section from official sheet names in case title row was edited
      if (sheetName.includes('laporan rapor')) {
        combinedRows.push(['LAPORAN RAPOR PENDIDIKAN  TAHUN 2026'])
      } else if (sheetName.includes('rekomendasi prioritas')) {
        combinedRows.push(['REKOMENDASI PRIORITAS PBD'])
      } else if (sheetName.includes('rekomendasi keseluruhan')) {
        combinedRows.push(['REKOMENDASI KESELURUHAN PBD'])
      } else if (sheetName.includes('rkjp') || sheetName.includes('arkas') || sheetName.includes('panduan')) {
        combinedRows.push(['LEMBAR KERJA RANCANGAN ARKAS'])
      }
      for (const row of s.data) {
        combinedRows.push(row as (string | number | boolean | Date | null | undefined)[])
      }
    }

    return parseRaporRows(combinedRows, currentIndikator, file.name)
  }

  if (ext === 'csv' || ext === 'txt') {
    const text = await file.text()
    return parseRaporCsvText(text, currentIndikator, file.name)
  }

  throw new Error(
    `Format .${ext ?? 'unknown'} belum didukung untuk parsing otomatis. Gunakan file .xlsx langsung dari Rapor Pendidikan Kemendikdasmen atau file .csv.`
  )
}
