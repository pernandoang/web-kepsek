import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  RefreshCw,
  Upload,
  Wallet,
} from 'lucide-react'
import type { AppState, NavMenuId } from '../types.ts'
import {
  calcEffectiveDays,
  calcRkasSummary,
  formatRupiah,
  getEffectiveCapaian,
} from '../data/defaults.ts'

interface DashboardViewProps {
  state: AppState
  onNavigate: (menu: NavMenuId) => void
  onSyncPbd: () => void
}

export function DashboardView({ state, onNavigate, onSyncPbd }: DashboardViewProps) {
  const avgSkor =
    state.indikator.length > 0
      ? Math.round(
          (state.indikator.reduce((sum, i) => sum + i.skor, 0) / state.indikator.length) * 10
        ) / 10
      : 0
  const perluBenahiCount = state.indikator.filter((i) => getEffectiveCapaian(i) !== 'Baik').length
  const { hariEfektif, pekanEfektif } = calcEffectiveDays(state.school.tahunAjaran, state.agenda)
  const rkas = calcRkasSummary(state.paguBos, state.rkas)

  const docChecklist: { id: NavMenuId; title: string; subtitle: string; ready: boolean }[] = [
    {
      id: 'pbd',
      title: '1. Analisis Rapor Pendidikan (PBD)',
      subtitle: `${state.indikator.length} indikator teranalisis`,
      ready: state.indikator.length > 0,
    },
    {
      id: 'kalender',
      title: '2. Kalender Pendidikan',
      subtitle: `${state.agenda.length} agenda terjadwal`,
      ready: state.agenda.length > 0,
    },
    {
      id: 'rkjm',
      title: '3. RKJM (Rencana 4 Tahun)',
      subtitle: `${state.rkjm.length} program strategis SNP`,
      ready: state.rkjm.length > 0,
    },
    {
      id: 'rkt',
      title: '4. RKT (Rencana Tahunan)',
      subtitle: `${state.rkt.length} kegiatan benahi tahunan`,
      ready: state.rkt.length > 0,
    },
    {
      id: 'rkas',
      title: '5. RKAS (Anggaran BOS)',
      subtitle: `${formatRupiah(rkas.totalBelanja)} teralokasi`,
      ready: state.rkas.length > 0 && !rkas.overBudget,
    },
    {
      id: 'kosp',
      title: '6. Dokumen KOSP',
      subtitle: 'Bab I – V lengkap siap cetak',
      ready: Boolean(state.kosp.visi.trim() && state.kosp.bab1.trim()),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Banner Selamat Datang */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            Data Rapor Pendidikan Tersinkronisasi
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Selamat Datang, {state.school.namaKepsek}
          </h2>
          <p className="text-sm text-slate-600">
            {state.school.namaSekolah} (NPSN: {state.school.npsn}) • Tahun Ajaran{' '}
            {state.school.tahunAjaran}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('pbd')}
            className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            Unggah / Analisis Rapor
          </button>
          <button
            type="button"
            onClick={onSyncPbd}
            className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Sinkron Otomatis PBD
          </button>
        </div>
      </section>

      {/* 4 Kartu Metrik Utama */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">Indikator Rapor</span>
            <BarChart3 className="w-4 h-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{avgSkor.toFixed(1)}</p>
          <p className="text-xs text-slate-600 mt-1">
            {perluBenahiCount > 0
              ? `${perluBenahiCount} indikator perlu benahi`
              : 'Semua indikator kategori Baik'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">Hari Efektif (HES)</span>
            <CalendarDays className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{hariEfektif} Hari</p>
          <p className="text-xs text-slate-600 mt-1">
            {pekanEfektif} Pekan Efektif (Ganjil & Genap)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">Program RKJM & RKT</span>
            <FolderKanban className="w-4 h-4 text-indigo-600" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">{state.rkt.length} Kegiatan</p>
          <p className="text-xs text-slate-600 mt-1">
            Dari {state.rkjm.length} program strategis 4 tahun
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wide">Total Belanja RKAS</span>
            <Wallet className="w-4 h-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="text-lg sm:text-xl font-extrabold text-slate-900 mt-2 tracking-tight tabular-nums">
            {formatRupiah(rkas.totalBelanja)}
          </p>
          <p className={`text-xs mt-1 ${rkas.overBudget ? 'text-red-600 font-semibold' : 'text-slate-600'}`}>
            Pagu BOS: {formatRupiah(state.paguBos)} ({rkas.persenSerapan}%)
          </p>
        </div>
      </section>

      {/* Grafik Capaian & Status Kesiapan Dokumen */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Grafik 6 Indikator Prioritas */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Capaian 6 Indikator Prioritas Rapor Pendidikan
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Skala 0–100 • Target capaian kategori Baik minimal 80
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                Kurang
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Sedang
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Baik
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {state.indikator.map((item) => {
              const capaian = getEffectiveCapaian(item)
              const barColor =
                capaian === 'Kurang'
                  ? 'bg-red-500'
                  : capaian === 'Sedang'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
              const badgeColor =
                capaian === 'Kurang'
                  ? 'bg-red-50 text-red-700'
                  : capaian === 'Sedang'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-emerald-50 text-emerald-700'

              return (
                <div key={item.kode} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-800 truncate">
                      <span className="font-bold text-slate-900 mr-1.5">{item.kode}</span>
                      {item.nama}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeColor}`}>
                        {capaian}
                      </span>
                      <span className="text-sm font-bold text-slate-900 w-10 text-right tabular-nums">
                        {item.skor.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="relative h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${Math.min(100, Math.max(0, item.skor))}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-px bg-slate-400/70"
                      style={{ left: '80%' }}
                      title="Batas Baik (80)"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Status Kesiapan Dokumen */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Status Kesiapan Dokumen</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih modul untuk menyunting dokumen sekolah
                </p>
              </div>
              <ClipboardList className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
            </div>

            <div className="divide-y divide-slate-100">
              {docChecklist.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onNavigate(doc.id)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors group"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <CheckCircle2
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        doc.ready ? 'text-emerald-600' : 'text-amber-500'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 truncate">
                        {doc.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{doc.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <p className="text-xs text-slate-500 text-center">
              Semua perubahan tersimpan otomatis di perangkat ini
            </p>
            <button
              type="button"
              onClick={() => onNavigate('kosp')}
              className="w-full min-h-11 inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              Buka Penyusun KOSP
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
