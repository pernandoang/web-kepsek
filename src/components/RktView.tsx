import { useState, type FormEvent } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import type { KegiatanRkt } from '../types.ts'
import { JADWAL_TRIWULAN_OPTIONS } from '../data/defaults.ts'

interface RktViewProps {
  tahunAjaran: string
  items: KegiatanRkt[]
  onAdd: (item: Omit<KegiatanRkt, 'id'>) => void
  onDelete: (id: string) => void
}

export function RktView({ tahunAjaran, items, onAdd, onDelete }: RktViewProps) {
  const [showForm, setShowForm] = useState(false)
  const [akarMasalah, setAkarMasalah] = useState('')
  const [kegiatan, setKegiatan] = useState('')
  const [indikator, setIndikator] = useState('')
  const [jadwal, setJadwal] = useState<string>(JADWAL_TRIWULAN_OPTIONS[0])
  const [penanggungJawab, setPenanggungJawab] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!akarMasalah.trim() || !kegiatan.trim()) return
    onAdd({
      akarMasalah: akarMasalah.trim(),
      kegiatan: kegiatan.trim(),
      indikator: indikator.trim() || 'Terlaksana sesuai target tahunan',
      jadwal,
      penanggungJawab: penanggungJawab.trim() || 'Kepala Sekolah',
    })
    setAkarMasalah('')
    setKegiatan('')
    setIndikator('')
    setPenanggungJawab('')
    setShowForm(false)
  }

  return (
    <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Rencana Kerja Tahunan (RKT) — {tahunAjaran}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Penjabaran operasional program prioritas tahun berjalan berbasis lembar kerja PBD
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shrink-0"
        >
          {showForm ? <X className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
          {showForm ? 'Tutup Form' : 'Tambah Kegiatan RKT'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-5 bg-slate-50 border-b border-slate-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rkt-akar" className="block text-xs font-semibold text-slate-700 mb-1">
                Identifikasi Akar Masalah
              </label>
              <input
                id="rkt-akar"
                type="text"
                required
                value={akarMasalah}
                onChange={(e) => setAkarMasalah(e.target.value)}
                placeholder="Contoh: A.2 Kemampuan Numerasi"
                className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label htmlFor="rkt-jadwal" className="block text-xs font-semibold text-slate-700 mb-1">
                Jadwal Pelaksanaan
              </label>
              <select
                id="rkt-jadwal"
                value={jadwal}
                onChange={(e) => setJadwal(e.target.value)}
                className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {JADWAL_TRIWULAN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="rkt-keg" className="block text-xs font-semibold text-slate-700 mb-1">
                Program / Kegiatan Benahi
              </label>
              <input
                id="rkt-keg"
                type="text"
                required
                value={kegiatan}
                onChange={(e) => setKegiatan(e.target.value)}
                placeholder="Contoh: Klinik Numerasi & Workshop Modul Ajar Kontekstual"
                className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label htmlFor="rkt-ind" className="block text-xs font-semibold text-slate-700 mb-1">
                Indikator Keberhasilan
              </label>
              <input
                id="rkt-ind"
                type="text"
                value={indikator}
                onChange={(e) => setIndikator(e.target.value)}
                placeholder="Contoh: 100% guru menerapkan modul baru"
                className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <div>
              <label htmlFor="rkt-pj" className="block text-xs font-semibold text-slate-700 mb-1">
                Penanggung Jawab
              </label>
              <input
                id="rkt-pj"
                type="text"
                value={penanggungJawab}
                onChange={(e) => setPenanggungJawab(e.target.value)}
                placeholder="Contoh: Wakasek Kurikulum"
                className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-10 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
            >
              Simpan Kegiatan
            </button>
          </div>
        </form>
      )}

      {/* Kartu Mobile */}
      <div className="md:hidden divide-y divide-slate-100">
        {items.map((item, idx) => (
          <div key={item.id} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-block text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                  {idx + 1}. {item.akarMasalah}
                </span>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.kegiatan}</h3>
              </div>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                aria-label={`Hapus kegiatan ${item.kegiatan}`}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-slate-600">Indikator: {item.indikator}</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                {item.jadwal}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-medium">
                PJ: {item.penanggungJawab}
              </span>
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
              <th className="py-3.5 px-4 w-52">Identifikasi Akar Masalah</th>
              <th className="py-3.5 px-4">Program / Kegiatan Benahi</th>
              <th className="py-3.5 px-4">Indikator Keberhasilan</th>
              <th className="py-3.5 px-4 w-40">Jadwal</th>
              <th className="py-3.5 px-4 w-40">Penanggung Jawab</th>
              <th className="py-3.5 px-4 w-16 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.map((item, idx) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors align-top">
                <td className="py-3.5 px-4 text-center text-slate-500 font-medium">{idx + 1}</td>
                <td className="py-3.5 px-4 font-medium text-slate-800">{item.akarMasalah}</td>
                <td className="py-3.5 px-4 font-semibold text-slate-900">{item.kegiatan}</td>
                <td className="py-3.5 px-4 text-slate-600">{item.indikator}</td>
                <td className="py-3.5 px-4 text-xs font-medium text-slate-700">{item.jadwal}</td>
                <td className="py-3.5 px-4 text-slate-700">{item.penanggungJawab}</td>
                <td className="py-3.5 px-4 text-center">
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Hapus kegiatan ${item.kegiatan}`}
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
  )
}
