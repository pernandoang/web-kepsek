import { useRef, type ChangeEvent } from 'react'
import { FileUp, Sparkles } from 'lucide-react'
import type { IndikatorPbd } from '../types.ts'
import { clampScore, getCapaian } from '../data/defaults.ts'

interface RaporPbdViewProps {
  indikator: IndikatorPbd[]
  lastUploadedFile: string | null
  onScoreChange: (kode: string, skor: number) => void
  onUploadFile: (file: File) => void
  onGenerateSync: () => void
}

function getBadgeClass(skor: number) {
  const label = getCapaian(skor)
  if (label === 'Kurang') return 'bg-red-50 text-red-700 border-red-200'
  if (label === 'Sedang') return 'bg-amber-50 text-amber-800 border-amber-200'
  return 'bg-emerald-50 text-emerald-700 border-emerald-200'
}

export function RaporPbdView({
  indikator,
  lastUploadedFile,
  onScoreChange,
  onUploadFile,
  onGenerateSync,
}: RaporPbdViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    onUploadFile(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      {/* Unggah & Sinkron PBD */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            Perencanaan Berbasis Data (PBD)
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Unggah File Rapor Pendidikan (CSV / Excel / PDF)
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Unggah unduhan Rapor Pendidikan. Sistem menandai indikator{' '}
            <strong className="text-red-700">Kurang (&lt;60)</strong> dan{' '}
            <strong className="text-amber-700">Sedang (60–79)</strong> untuk direkomendasikan ke
            RKJM, RKT, RKAS, dan Bab I KOSP.
          </p>
          {lastUploadedFile && (
            <p className="text-xs font-medium text-emerald-700 pt-1">
              File terakhir diproses: {lastUploadedFile}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <FileUp className="w-4 h-4" aria-hidden="true" />
            Pilih File Rapor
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
      </section>

      {/* Matriks IRB */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Matriks Identifikasi, Refleksi & Benahi (IRB)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ubah skor indikator secara langsung untuk melihat pembaruan capaian secara real-time
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
              Kurang (&lt;60)
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Sedang (60–79)
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Baik (≥80)
            </span>
          </div>
        </div>

        {/* Tampilan Kartu Mobile */}
        <div className="md:hidden divide-y divide-slate-100">
          {indikator.map((item) => (
            <div key={item.kode} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-blue-700">{item.kode}</span>
                  <h4 className="text-sm font-bold text-slate-900">{item.nama}</h4>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border shrink-0 ${getBadgeClass(
                    item.skor
                  )}`}
                >
                  {getCapaian(item.skor)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <label
                  htmlFor={`mobile-score-${item.kode}`}
                  className="text-xs font-semibold text-slate-600"
                >
                  Skor (0–100):
                </label>
                <input
                  id={`mobile-score-${item.kode}`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="0.1"
                  value={item.skor}
                  onChange={(e) => onScoreChange(item.kode, clampScore(Number(e.target.value)))}
                  className="w-24 min-h-10 px-3 py-1.5 text-sm font-semibold text-slate-900 border border-slate-300 rounded-lg tabular-nums"
                />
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
          ))}
        </div>

        {/* Tampilan Tabel Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th className="py-3.5 px-5 w-56">Kode & Indikator</th>
                <th className="py-3.5 px-4 w-28">Skor</th>
                <th className="py-3.5 px-4 w-28">Capaian</th>
                <th className="py-3.5 px-4">Refleksi Akar Masalah</th>
                <th className="py-3.5 px-5">Rekomendasi Kegiatan Benahi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {indikator.map((item) => (
                <tr key={item.kode} className="hover:bg-slate-50/70 transition-colors align-top">
                  <td className="py-4 px-5">
                    <span className="inline-block text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded mb-1">
                      {item.kode}
                    </span>
                    <p className="font-semibold text-slate-900">{item.nama}</p>
                  </td>
                  <td className="py-4 px-4">
                    <input
                      aria-label={`Skor ${item.kode} ${item.nama}`}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={100}
                      step="0.1"
                      value={item.skor}
                      onChange={(e) => onScoreChange(item.kode, clampScore(Number(e.target.value)))}
                      className="w-20 px-2.5 py-1.5 text-sm font-semibold text-slate-900 border border-slate-300 rounded-lg tabular-nums focus:border-blue-600"
                    />
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${getBadgeClass(
                        item.skor
                      )}`}
                    >
                      {getCapaian(item.skor)}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-slate-600 leading-relaxed">{item.refleksi}</td>
                  <td className="py-4 px-5 text-slate-700 leading-relaxed">{item.rekomendasi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
