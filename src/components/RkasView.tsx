import { useState, type FormEvent } from 'react'
import { AlertTriangle, Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import type { ItemRkas } from '../types.ts'
import { calcRkasSummary, formatRupiah, KOMPONEN_BOS_OPTIONS } from '../data/defaults.ts'

interface RkasViewProps {
  paguBos: number
  items: ItemRkas[]
  onUpdatePagu: (pagu: number) => void
  onAdd: (item: Omit<ItemRkas, 'id'>) => void
  onDelete: (id: string) => void
}

export function RkasView({ paguBos, items, onUpdatePagu, onAdd, onDelete }: RkasViewProps) {
  const [editingPagu, setEditingPagu] = useState(false)
  const [paguInput, setPaguInput] = useState(String(paguBos))

  const [showForm, setShowForm] = useState(false)
  const [komponen, setKomponen] = useState<string>(KOMPONEN_BOS_OPTIONS[0])
  const [uraian, setUraian] = useState('')
  const [volume, setVolume] = useState('1')
  const [satuan, setSatuan] = useState('Kegiatan')
  const [hargaSatuan, setHargaSatuan] = useState('5000000')

  const summary = calcRkasSummary(paguBos, items)

  function handleSavePagu(e: FormEvent) {
    e.preventDefault()
    const parsed = Number(paguInput)
    if (Number.isFinite(parsed) && parsed >= 0) {
      onUpdatePagu(Math.round(parsed))
      setEditingPagu(false)
    }
  }

  function handleAddSubmit(e: FormEvent) {
    e.preventDefault()
    const vol = Number(volume)
    const harga = Number(hargaSatuan)
    if (!uraian.trim() || !Number.isFinite(vol) || vol <= 0 || !Number.isFinite(harga) || harga < 0) {
      return
    }
    onAdd({
      komponen,
      uraian: uraian.trim(),
      volume: vol,
      satuan: satuan.trim() || 'Unit',
      hargaSatuan: Math.round(harga),
    })
    setUraian('')
    setVolume('1')
    setHargaSatuan('5000000')
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      {/* Kartu Ringkasan Anggaran BOS */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Pagu Penerimaan BOS Reguler
            </span>
            {!editingPagu && (
              <button
                type="button"
                onClick={() => {
                  setPaguInput(String(paguBos))
                  setEditingPagu(true)
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                Ubah Pagu
              </button>
            )}
          </div>

          {editingPagu ? (
            <form onSubmit={handleSavePagu} className="flex items-center gap-2 pt-1">
              <input
                aria-label="Nominal Pagu BOS"
                type="number"
                inputMode="numeric"
                min={0}
                value={paguInput}
                onChange={(e) => setPaguInput(e.target.value)}
                className="w-full min-h-10 px-3 py-1.5 text-sm font-semibold border border-slate-300 rounded-lg tabular-nums"
              />
              <button
                type="submit"
                aria-label="Simpan Pagu"
                className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Batal"
                onClick={() => setEditingPagu(false)}
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatRupiah(paguBos)}
            </p>
          )}
          <p className="text-xs text-slate-500">Berdasarkan jumlah peserta didik aktif</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Rencana Belanja RKAS
          </span>
          <p className="text-2xl font-extrabold text-blue-700 tabular-nums">
            {formatRupiah(summary.totalBelanja)}
          </p>
          <p className="text-xs text-slate-500">{items.length} rincian kegiatan teralokasi</p>
        </div>

        <div
          className={`border rounded-2xl p-5 space-y-2 ${
            summary.overBudget
              ? 'bg-red-50/70 border-red-200'
              : 'bg-white border-slate-200'
          }`}
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Sisa Saldo Anggaran
          </span>
          <p
            className={`text-2xl font-extrabold tabular-nums ${
              summary.overBudget ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {formatRupiah(summary.sisaSaldo)}
          </p>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className={summary.overBudget ? 'text-red-700 font-semibold' : 'text-slate-600'}>
                {summary.overBudget
                  ? 'Melebihi Pagu BOS!'
                  : `Terserap ${summary.persenSerapan}% dari Pagu BOS`}
              </span>
              {summary.overBudget && (
                <AlertTriangle className="w-4 h-4 text-red-600" aria-hidden="true" />
              )}
            </div>
            <div className="h-2 bg-slate-200/80 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  summary.overBudget ? 'bg-red-600' : 'bg-blue-600'
                }`}
                style={{ width: `${Math.min(100, summary.persenSerapan)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tabel Rincian Belanja */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Rincian Rencana Kegiatan & Anggaran Sekolah (RKAS)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Terhubung dengan kegiatan RKT dan komponen penggunaan Dana BOS
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shrink-0"
          >
            {showForm ? <X className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
            {showForm ? 'Tutup Form' : 'Tambah Rincian Belanja'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleAddSubmit} className="p-5 bg-slate-50 border-b border-slate-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5">
                <label htmlFor="rkas-komp" className="block text-xs font-semibold text-slate-700 mb-1">
                  Komponen BOS
                </label>
                <select
                  id="rkas-komp"
                  value={komponen}
                  onChange={(e) => setKomponen(e.target.value)}
                  className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {KOMPONEN_BOS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-7">
                <label htmlFor="rkas-uraian" className="block text-xs font-semibold text-slate-700 mb-1">
                  Uraian Kegiatan / Belanja
                </label>
                <input
                  id="rkas-uraian"
                  type="text"
                  required
                  value={uraian}
                  onChange={(e) => setUraian(e.target.value)}
                  placeholder="Contoh: Pengadaan Buku Pengayaan Literasi"
                  className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div className="md:col-span-3">
                <label htmlFor="rkas-vol" className="block text-xs font-semibold text-slate-700 mb-1">
                  Volume
                </label>
                <input
                  id="rkas-vol"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  required
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white tabular-nums"
                />
              </div>
              <div className="md:col-span-3">
                <label htmlFor="rkas-sat" className="block text-xs font-semibold text-slate-700 mb-1">
                  Satuan
                </label>
                <input
                  id="rkas-sat"
                  type="text"
                  required
                  value={satuan}
                  onChange={(e) => setSatuan(e.target.value)}
                  placeholder="Paket / Unit / Kegiatan"
                  className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                />
              </div>
              <div className="md:col-span-6">
                <label htmlFor="rkas-harga" className="block text-xs font-semibold text-slate-700 mb-1">
                  Harga Satuan (Rp)
                </label>
                <input
                  id="rkas-harga"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  required
                  value={hargaSatuan}
                  onChange={(e) => setHargaSatuan(e.target.value)}
                  className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white tabular-nums"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                Subtotal:{' '}
                <strong className="text-slate-900">
                  {formatRupiah((Number(volume) || 0) * (Number(hargaSatuan) || 0))}
                </strong>
              </p>
              <button
                type="submit"
                className="min-h-10 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors"
              >
                Simpan Rincian
              </button>
            </div>
          </form>
        )}

        {/* Kartu Mobile */}
        <div className="md:hidden divide-y divide-slate-100">
          {items.map((item, idx) => (
            <div key={item.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-block text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {idx + 1}. {item.komponen}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">{item.uraian}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Hapus belanja ${item.uraian}`}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                <span>
                  {item.volume} {item.satuan} × {formatRupiah(item.hargaSatuan)}
                </span>
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {formatRupiah(item.volume * item.hargaSatuan)}
                </span>
              </div>
            </div>
          ))}
          <div className="p-4 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-700">Total Belanja RKAS</span>
            <span className="text-base font-extrabold text-blue-700 tabular-nums">
              {formatRupiah(summary.totalBelanja)}
            </span>
          </div>
        </div>

        {/* Tabel Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th className="py-3.5 px-4 w-12 text-center">No</th>
                <th className="py-3.5 px-4 w-52">Komponen BOS</th>
                <th className="py-3.5 px-4">Uraian Kegiatan / Belanja</th>
                <th className="py-3.5 px-4 w-32 text-right">Volume</th>
                <th className="py-3.5 px-4 w-36 text-right">Harga Satuan</th>
                <th className="py-3.5 px-4 w-40 text-right">Jumlah Total</th>
                <th className="py-3.5 px-4 w-16 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 text-center text-slate-500 font-medium">{idx + 1}</td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-blue-700">{item.komponen}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-900">{item.uraian}</td>
                  <td className="py-3.5 px-4 text-right text-slate-700 tabular-nums">
                    {item.volume} {item.satuan}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700 tabular-nums">
                    {formatRupiah(item.hargaSatuan)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                    {formatRupiah(item.volume * item.hargaSatuan)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Hapus belanja ${item.uraian}`}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 border-t-2 border-slate-200">
                <td colSpan={5} className="py-4 px-4 text-right text-xs font-bold uppercase text-slate-700">
                  Total Anggaran Belanja RKAS
                </td>
                <td className="py-4 px-4 text-right text-base font-extrabold text-blue-700 tabular-nums">
                  {formatRupiah(summary.totalBelanja)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  )
}
