import { useRef, useState, type ChangeEvent } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileSpreadsheet,
  FileUp,
  Sparkles,
} from 'lucide-react'
import type {
  CapaianLabel,
  IndikatorPbd,
  RaporImportMeta,
  RekomendasiPrioritasItem,
} from '../types.ts'
import { clampScore, getEffectiveCapaian } from '../data/defaults.ts'

interface RaporPbdViewProps {
  schoolName: string
  indikator: IndikatorPbd[]
  rekomendasiPrioritas: RekomendasiPrioritasItem[]
  raporMeta: RaporImportMeta | null
  onScoreChange: (kode: string, skor: number) => void
  onUploadFile: (file: File) => Promise<void>
  onApplyDetectedSchool: (namaSekolah: string) => void
  onGenerateSync: () => void
}

function getBadgeClass(label: CapaianLabel) {
  if (label === 'Kurang') return 'bg-red-50 text-red-700 border-red-200'
  if (label === 'Sedang') return 'bg-amber-50 text-amber-800 border-amber-200'
  return 'bg-emerald-50 text-emerald-700 border-emerald-200'
}

export function RaporPbdView({
  schoolName,
  indikator,
  rekomendasiPrioritas,
  raporMeta,
  onScoreChange,
  onUploadFile,
  onApplyDetectedSchool,
  onGenerateSync,
}: RaporPbdViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    setUploading(true)
    try {
      await onUploadFile(file)
    } finally {
      setUploading(false)
    }
  }

  const showApplySchoolBtn =
    Boolean(raporMeta?.namaSekolah) &&
    raporMeta!.namaSekolah!.toLowerCase() !== schoolName.trim().toLowerCase()

  return (
    <div className="space-y-6">
      {/* Unggah & Sinkron PBD */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Perencanaan Berbasis Data (PBD)
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Unggah File Unduhan Rapor Pendidikan (.xlsx / .csv)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Mendukung langsung file Excel (<code>.xlsx</code>) atau <code>.csv</code> resmi dari{' '}
              <strong>raporpendidikan.kemendikdasmen.go.id</strong> — otomatis membaca lembar{' '}
              <em>Laporan Rapor Pendidikan</em> dan <em>Rekomendasi Prioritas PBD</em> beserta
              padanan kegiatan ARKAS.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 transition-colors"
            >
              <FileUp className="w-4 h-4" aria-hidden="true" />
              {uploading ? 'Membaca File...' : 'Pilih File (.xlsx / .csv)'}
            </button>
            <button
              type="button"
              onClick={onGenerateSync}
              className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Generate ke RKJM, RKT & RKAS
            </button>
          </div>
        </div>

        {/* Ringkasan File Terunggah */}
        {raporMeta && (
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="text-xs sm:text-sm text-emerald-950 space-y-0.5 min-w-0">
                <p className="font-semibold truncate">
                  {raporMeta.fileName}
                  {raporMeta.tahun ? ` • Tahun ${raporMeta.tahun}` : ''}
                  {raporMeta.diperbarui ? ` (Diperbarui ${raporMeta.diperbarui})` : ''}
                </p>
                <p className="text-xs text-emerald-800">
                  {raporMeta.namaSekolah ? `${raporMeta.namaSekolah} • ` : ''}
                  {raporMeta.totalIndikatorDibaca} indikator terbaca
                  {raporMeta.totalRekomendasiPrioritas > 0
                    ? ` • ${raporMeta.totalRekomendasiPrioritas} rekomendasi prioritas & padanan ARKAS`
                    : ''}
                </p>
              </div>
            </div>

            {showApplySchoolBtn && (
              <button
                type="button"
                onClick={() => onApplyDetectedSchool(raporMeta.namaSekolah!)}
                className="min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors shrink-0"
              >
                Pakai Nama Sekolah Ini
              </button>
            )}
          </div>
        )}
      </section>

      {/* Matriks IRB */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Matriks Identifikasi, Refleksi & Benahi (IRB)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Menggunakan capaian resmi Kemendikdasmen saat diimpor; ubah skor kapan saja untuk
              simulasi real-time
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
              Kurang
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Sedang
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Baik
            </span>
          </div>
        </div>

        {/* Tampilan Kartu Mobile */}
        <div className="md:hidden divide-y divide-slate-100">
          {indikator.map((item) => {
            const capaian = getEffectiveCapaian(item)
            return (
              <div key={item.kode} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-blue-700">{item.kode}</span>
                    <h4 className="text-sm font-bold text-slate-900">{item.nama}</h4>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full border shrink-0 ${getBadgeClass(
                      capaian
                    )}`}
                  >
                    {capaian}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor={`mobile-score-${item.kode}`}
                    className="text-xs font-semibold text-slate-600"
                  >
                    Skor:
                  </label>
                  <input
                    id={`mobile-score-${item.kode}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step="0.01"
                    value={item.skor}
                    onChange={(e) => onScoreChange(item.kode, clampScore(Number(e.target.value)))}
                    className="w-24 min-h-10 px-3 py-1.5 text-sm font-semibold text-slate-900 border border-slate-300 rounded-lg tabular-nums"
                  />
                  {item.perubahanSkor && (
                    <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                      {item.perubahanSkor}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 rounded-xl p-3">
                  <p>
                    <strong className="text-slate-800">Refleksi:</strong> {item.refleksi}
                  </p>
                  <p>
                    <strong className="text-slate-800">Benahi:</strong> {item.rekomendasi}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Tampilan Tabel Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th className="py-3.5 px-5 w-56">Kode & Indikator</th>
                <th className="py-3.5 px-4 w-32">Skor</th>
                <th className="py-3.5 px-4 w-28">Capaian</th>
                <th className="py-3.5 px-4">Refleksi Akar Masalah</th>
                <th className="py-3.5 px-5">Rekomendasi Kegiatan Benahi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {indikator.map((item) => {
                const capaian = getEffectiveCapaian(item)
                return (
                  <tr key={item.kode} className="hover:bg-slate-50/70 transition-colors align-top">
                    <td className="py-4 px-5">
                      <span className="inline-block text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded mb-1">
                        {item.kode}
                      </span>
                      <p className="font-semibold text-slate-900">{item.nama}</p>
                      {item.peringkatKab && (
                        <p className="text-[11px] text-slate-500 mt-1">{item.peringkatKab}</p>
                      )}
                    </td>
                    <td className="py-4 px-4 space-y-1.5">
                      <input
                        aria-label={`Skor ${item.kode} ${item.nama}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={100}
                        step="0.01"
                        value={item.skor}
                        onChange={(e) =>
                          onScoreChange(item.kode, clampScore(Number(e.target.value)))
                        }
                        className="w-24 px-2.5 py-1.5 text-sm font-semibold text-slate-900 border border-slate-300 rounded-lg tabular-nums focus:border-blue-600"
                      />
                      {item.perubahanSkor && (
                        <p className="text-[11px] font-medium text-slate-500">
                          {item.perubahanSkor}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${getBadgeClass(
                          capaian
                        )}`}
                      >
                        {capaian}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-600 leading-relaxed">{item.refleksi}</td>
                    <td className="py-4 px-5 text-slate-700 leading-relaxed">{item.rekomendasi}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rekomendasi Prioritas Resmi dari File Rapor Pendidikan */}
      {rekomendasiPrioritas.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                Rekomendasi Prioritas PBD (Resmi Kemendikdasmen)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {rekomendasiPrioritas.length} pasangan prioritas terbaca dari file — klik untuk
                melihat inspirasi benahi & padanan kegiatan ARKAS
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {rekomendasiPrioritas.map((rec, idx) => (
              <details key={rec.id} className="group p-4 sm:p-5">
                <summary className="list-none flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        Prioritas #{idx + 1}
                      </span>
                      <span className="text-sm font-bold text-slate-900">{rec.identifikasi}</span>
                      {rec.skor && (
                        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          Skor {rec.skor}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">Akar Masalah:</strong>{' '}
                      {rec.akarLevel2 || rec.akarLevel1}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {rec.kegiatanBenahi}
                    </p>
                  </div>
                  <ChevronDown
                    className="w-5 h-5 text-slate-400 shrink-0 mt-0.5 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 text-xs sm:text-sm">
                  {rec.inspirasi && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Inspirasi Kegiatan Benahi
                      </p>
                      <p className="text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 rounded-xl p-3.5">
                        {rec.inspirasi}
                      </p>
                    </div>
                  )}

                  {rec.kegiatanArkas.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Padanan Kegiatan ARKAS (BOS Reguler)
                      </p>
                      <ul className="list-disc pl-5 space-y-1 text-slate-700">
                        {rec.kegiatanArkas.map((k, kIdx) => (
                          <li key={kIdx}>{k}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {rec.tautanReferensi && (
                    <a
                      href={rec.tautanReferensi}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Buka Materi Referensi Rumah Pendidikan
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
