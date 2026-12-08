import { useState, type FormEvent } from 'react'
import { Check, Minus, Plus, Trash2, X } from 'lucide-react'
import type { ProgramRkjm } from '../types.ts'
import { STANDAR_SNP_OPTIONS } from '../data/defaults.ts'

interface RkjmViewProps {
  items: ProgramRkjm[]
  onAdd: (item: Omit<ProgramRkjm, 'id'>) => void
  onToggleYear: (id: string, yearIndex: number) => void
  onDelete: (id: string) => void
}

export function RkjmView({ items, onAdd, onToggleYear, onDelete }: RkjmViewProps) {
  const [showForm, setShowForm] = useState(false)
  const [standar, setStandar] = useState<string>(STANDAR_SNP_OPTIONS[0])
  const [program, setProgram] = useState('')
  const [target, setTarget] = useState('')
  const [tahun, setTahun] = useState<[boolean, boolean, boolean, boolean]>([true, true, false, false])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!program.trim() || !target.trim()) return
    onAdd({ standar, program: program.trim(), target: target.trim(), tahun })
    setProgram('')
    setTarget('')
    setTahun([true, true, false, false])
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Rencana Kerja Jangka Menengah (RKJM 4 Tahun)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Program strategis berbasis 8 SNP & Rapor Pendidikan • Klik Th 1–Th 4 untuk mengubah jadwal
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shrink-0"
          >
            {showForm ? <X className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
            {showForm ? 'Tutup Form' : 'Tambah Program RKJM'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="p-5 bg-slate-50 border-b border-slate-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rkjm-snp" className="block text-xs font-semibold text-slate-700 mb-1">
                  Standar Nasional Pendidikan (SNP)
                </label>
                <select
                  id="rkjm-snp"
                  value={standar}
                  onChange={(e) => setStandar(e.target.value)}
                  className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {STANDAR_SNP_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rkjm-target" className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Indikator 4 Tahun
                </label>
                <input
                  id="rkjm-target"
                  type="text"
                  required
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="Contoh: Skor literasi ≥ 80 (Kategori Baik)"
                  className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="rkjm-prog" className="block text-xs font-semibold text-slate-700 mb-1">
                  Program Strategis
                </label>
                <input
                  id="rkjm-prog"
                  type="text"
                  required
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  placeholder="Contoh: Revitalisasi Perpustakaan Digital dan Program Literasi Kelas"
                  className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 mr-1">Tahun Pelaksanaan:</span>
                {tahun.map((checked, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setTahun((prev) => {
                        const next = [...prev] as [boolean, boolean, boolean, boolean]
                        next[idx] = !next[idx]
                        return next
                      })
                    }
                    className={`min-h-9 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      checked
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    Th {idx + 1}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="min-h-10 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
              >
                Simpan Program
              </button>
            </div>
          </form>
        )}

        {/* Kartu Mobile */}
        <div className="md:hidden divide-y divide-slate-100">
          {items.map((item, idx) => (
            <div key={item.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-block text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {idx + 1}. {item.standar}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.program}</h3>
                  <p className="text-xs text-slate-600">Target: {item.target}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Hapus program ${item.program}`}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {item.tahun.map((active, yIdx) => (
                  <button
                    key={yIdx}
                    type="button"
                    onClick={() => onToggleYear(item.id, yIdx)}
                    className={`min-h-9 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-1 transition-colors ${
                      active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}
                  >
                    Th {yIdx + 1}
                    {active ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Minus className="w-3.5 h-3.5" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Tabel Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th className="py-3.5 px-4 w-12 text-center">No</th>
                <th className="py-3.5 px-4 w-48">Standar (SNP)</th>
                <th className="py-3.5 px-4">Program Strategis</th>
                <th className="py-3.5 px-4">Target Indikator 4 Tahun</th>
                <th className="py-3.5 px-2 w-14 text-center">Th 1</th>
                <th className="py-3.5 px-2 w-14 text-center">Th 2</th>
                <th className="py-3.5 px-2 w-14 text-center">Th 3</th>
                <th className="py-3.5 px-2 w-14 text-center">Th 4</th>
                <th className="py-3.5 px-4 w-16 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 text-center text-slate-500 font-medium">{idx + 1}</td>
                  <td className="py-3.5 px-4">
                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md inline-block">
                      {item.standar}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{item.program}</td>
                  <td className="py-3.5 px-4 text-slate-600">{item.target}</td>
                  {item.tahun.map((active, yIdx) => (
                    <td key={yIdx} className="py-3.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleYear(item.id, yIdx)}
                        aria-label={`Toggle Tahun ${yIdx + 1} untuk ${item.program}`}
                        className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-colors ${
                          active
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-white text-slate-300 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {active ? <Check className="w-4 h-4" aria-hidden="true" /> : <Minus className="w-4 h-4" aria-hidden="true" />}
                      </button>
                    </td>
                  ))}
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Hapus program ${item.program}`}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
