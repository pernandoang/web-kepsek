import { useState, type FormEvent } from 'react'
import { CalendarPlus, Trash2 } from 'lucide-react'
import type { AgendaKalender, JenisAgenda } from '../types.ts'
import { getStartYear } from '../data/defaults.ts'

interface KalenderViewProps {
  tahunAjaran: string
  agenda: AgendaKalender[]
  onAddAgenda: (item: Omit<AgendaKalender, 'id'>) => void
  onDeleteAgenda: (id: string) => void
}

const ACADEMIC_MONTHS = [
  { monthIndex: 6, yearOffset: 0, label: 'Juli (Awal Tahun Ajaran)' },
  { monthIndex: 7, yearOffset: 0, label: 'Agustus' },
  { monthIndex: 8, yearOffset: 0, label: 'September' },
  { monthIndex: 9, yearOffset: 0, label: 'Oktober' },
  { monthIndex: 10, yearOffset: 0, label: 'November' },
  { monthIndex: 11, yearOffset: 0, label: 'Desember (ASAS & Rapor Ganjil)' },
  { monthIndex: 0, yearOffset: 1, label: 'Januari (Awal Sem. Genap)' },
  { monthIndex: 1, yearOffset: 1, label: 'Februari' },
  { monthIndex: 2, yearOffset: 1, label: 'Maret' },
  { monthIndex: 3, yearOffset: 1, label: 'April' },
  { monthIndex: 4, yearOffset: 1, label: 'Mei' },
  { monthIndex: 5, yearOffset: 1, label: 'Juni (ASAT & Kenaikan Kelas)' },
]

const DAYS_HEADER = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function getJenisStyle(jenis: JenisAgenda) {
  if (jenis === 'libur') return 'bg-red-50 text-red-700 border-red-200'
  if (jenis === 'asesmen') return 'bg-amber-50 text-amber-800 border-amber-200'
  return 'bg-blue-50 text-blue-700 border-blue-200'
}

function getJenisLabel(jenis: JenisAgenda) {
  if (jenis === 'libur') return 'Libur / Cuti'
  if (jenis === 'asesmen') return 'Asesmen / Ujian'
  return 'Kegiatan Sekolah'
}

export function KalenderView({
  tahunAjaran,
  agenda,
  onAddAgenda,
  onDeleteAgenda,
}: KalenderViewProps) {
  const startYear = getStartYear(tahunAjaran)
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [tanggal, setTanggal] = useState(`${startYear}-07-15`)
  const [jenis, setJenis] = useState<JenisAgenda>('kegiatan')
  const [nama, setNama] = useState('')

  const activeMonth = ACADEMIC_MONTHS[selectedIdx]
  const year = startYear + activeMonth.yearOffset
  const month = activeMonth.monthIndex

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  // Monday-first offset (0 = Mon ... 6 = Sun)
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7

  const agendaByDate = new Map<string, AgendaKalender[]>()
  for (const item of agenda) {
    const list = agendaByDate.get(item.tanggal) ?? []
    list.push(item)
    agendaByDate.set(item.tanggal, list)
  }

  const sortedAgenda = [...agenda].sort((a, b) => a.tanggal.localeCompare(b.tanggal))

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!tanggal || !nama.trim()) return
    onAddAgenda({ tanggal, jenis, nama: nama.trim() })
    setNama('')
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Kalender Bulanan */}
      <section className="xl:col-span-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Kalender Pendidikan {tahunAjaran}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik tanggal untuk memilih cepat di form tambah agenda
            </p>
          </div>
          <select
            aria-label="Pilih Bulan"
            value={selectedIdx}
            onChange={(e) => setSelectedIdx(Number(e.target.value))}
            className="min-h-11 px-3.5 py-2 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:border-blue-600"
          >
            {ACADEMIC_MONTHS.map((m, idx) => (
              <option key={m.label} value={idx}>
                {m.label} {startYear + m.yearOffset}
              </option>
            ))}
          </select>
        </div>

        {/* Legenda */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-200 border border-slate-300" />
            Hari Efektif
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            Libur / Akhir Pekan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            Asesmen / Ujian
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            Kegiatan Sekolah / MPLS
          </span>
        </div>

        {/* Grid Kalender */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {DAYS_HEADER.map((d) => (
            <div
              key={d}
              className="text-center text-xs font-semibold text-slate-500 py-1.5"
            >
              {d}
            </div>
          ))}

          {Array.from({ length: firstDayOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="h-14 sm:h-20 rounded-xl bg-slate-50/50" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1
            const iso = `${year}-${pad2(month + 1)}-${pad2(dayNum)}`
            const dow = new Date(year, month, dayNum).getDay()
            const isSunday = dow === 0
            const items = agendaByDate.get(iso) ?? []
            const primaryEvent = items[0]
            const isSelected = tanggal === iso

            let cellStyle = 'bg-white border-slate-200 text-slate-800 hover:border-blue-400'
            if (primaryEvent) {
              cellStyle = getJenisStyle(primaryEvent.jenis)
            } else if (isSunday) {
              cellStyle = 'bg-red-50/60 border-red-100 text-red-600'
            }

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setTanggal(iso)}
                title={primaryEvent ? `${iso}: ${primaryEvent.nama}` : iso}
                className={`h-14 sm:h-20 p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-colors ${cellStyle} ${
                  isSelected ? 'ring-2 ring-blue-600 ring-offset-1' : ''
                }`}
              >
                <span className="text-xs sm:text-sm font-bold leading-none">{dayNum}</span>
                <span className="text-[10px] sm:text-[11px] leading-tight line-clamp-2 font-medium">
                  {primaryEvent ? primaryEvent.nama : isSunday ? 'Libur' : ''}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Form Tambah Agenda + Daftar Agenda */}
      <div className="xl:col-span-4 space-y-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <h3 className="text-base font-bold text-slate-900">Tambah Agenda Kalender</h3>

          <div>
            <label htmlFor="ag-tanggal" className="block text-xs font-semibold text-slate-700 mb-1">
              Tanggal
            </label>
            <input
              id="ag-tanggal"
              type="date"
              required
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="ag-jenis" className="block text-xs font-semibold text-slate-700 mb-1">
              Jenis Kegiatan
            </label>
            <select
              id="ag-jenis"
              value={jenis}
              onChange={(e) => setJenis(e.target.value as JenisAgenda)}
              className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:border-blue-600"
            >
              <option value="kegiatan">Kegiatan Sekolah / MPLS / P5</option>
              <option value="asesmen">Asesmen / ANBK / ASAS / ASAT</option>
              <option value="libur">Hari Libur / Cuti Bersama</option>
            </select>
          </div>

          <div>
            <label htmlFor="ag-nama" className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Kegiatan
            </label>
            <input
              id="ag-nama"
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Pelaksanaan ANBK Utama"
              className="w-full min-h-11 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:border-blue-600"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-11 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
          >
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
            Simpan ke Kalender
          </button>
        </form>

        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Agenda Penting Tahun Ini</h3>
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
              {sortedAgenda.length} Agenda
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
            {sortedAgenda.map((item) => (
              <div key={item.id} className="py-3 flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-700 tabular-nums">
                      {item.tanggal}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getJenisStyle(
                        item.jenis
                      )}`}
                    >
                      {getJenisLabel(item.jenis)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 leading-snug">{item.nama}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteAgenda(item.id)}
                  aria-label={`Hapus agenda ${item.nama}`}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
