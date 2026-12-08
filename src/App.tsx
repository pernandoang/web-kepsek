import { useEffect, useState, type ComponentType } from 'react'
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react'
import type {
  AgendaKalender,
  AppState,
  ItemRkas,
  KegiatanRkt,
  KospData,
  NavMenuId,
  ProgramRkjm,
  SchoolIdentity,
} from './types.ts'
import {
  buildKospBab1,
  createInitialState,
  generatePbdSync,
  loadState,
  saveState,
} from './data/defaults.ts'
import { parseRaporFile } from './data/raporFileLoader.ts'
import { Onboarding } from './components/Onboarding.tsx'
import { DashboardView } from './components/DashboardView.tsx'
import { RaporPbdView } from './components/RaporPbdView.tsx'
import { KalenderView } from './components/KalenderView.tsx'
import { RkjmView } from './components/RkjmView.tsx'
import { RktView } from './components/RktView.tsx'
import { RkasView } from './components/RkasView.tsx'
import { KospView } from './components/KospView.tsx'
import { PrintModal } from './components/PrintModal.tsx'

interface NavItem {
  id: NavMenuId
  label: string
  title: string
  subtitle: string
  icon: ComponentType<{ className?: string }>
}

const NAV_GROUPS: { group: string; items: NavItem[] }[] = [
  {
    group: 'Utama',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard Ringkasan',
        title: 'Dashboard Kepala Sekolah',
        subtitle: 'Ringkasan mutu pendidikan, program prioritas, dan kesiapan dokumen',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    group: 'Perencanaan Berbasis Data',
    items: [
      {
        id: 'pbd',
        label: 'Rapor Pendidikan PBD',
        title: 'Analisis Rapor Pendidikan (PBD)',
        subtitle: 'Identifikasi indikator prioritas, refleksi akar masalah, dan rekomendasi benahi',
        icon: BarChart3,
      },
      {
        id: 'kalender',
        label: 'Kalender Pendidikan',
        title: 'Kalender Pendidikan',
        subtitle: 'Pengaturan hari efektif sekolah, asesmen, dan agenda tahun ajaran',
        icon: CalendarDays,
      },
    ],
  },
  {
    group: 'Dokumen Strategis & Anggaran',
    items: [
      {
        id: 'rkjm',
        label: 'RKJM (4 Tahun)',
        title: 'Rencana Kerja Jangka Menengah (RKJM)',
        subtitle: 'Perencanaan strategis 4 tahun berbasis 8 Standar Nasional Pendidikan',
        icon: FolderKanban,
      },
      {
        id: 'rkt',
        label: 'RKT (Tahunan)',
        title: 'Rencana Kerja Tahunan (RKT)',
        subtitle: 'Penjabaran program operasional tahun berjalan berbasis Rapor Pendidikan',
        icon: ClipboardList,
      },
      {
        id: 'rkas',
        label: 'RKAS (Anggaran BOS)',
        title: 'Rencana Kegiatan & Anggaran Sekolah (RKAS)',
        subtitle: 'Alokasi dana BOS yang sinkron dengan program RKT',
        icon: Wallet,
      },
      {
        id: 'kosp',
        label: 'Dokumen KOSP',
        title: 'Dokumen KOSP (Kurikulum Operasional)',
        subtitle: 'Penyusunan Bab I–V lengkap dengan pratinjau kop surat siap cetak',
        icon: BookOpen,
      },
    ],
  },
]

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items)

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadState())
  const [activeMenu, setActiveMenu] = useState<NavMenuId>('dashboard')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!drawerOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  function notify(msg: string) {
    setToast(msg)
  }

  function handleLogin(school: SchoolIdentity) {
    setState((prev) => ({
      ...prev,
      isLoggedIn: true,
      school,
      kosp: prev.kosp.bab1Custom
        ? prev.kosp
        : { ...prev.kosp, bab1: buildKospBab1(school, prev.indikator) },
    }))
    setActiveMenu('dashboard')
    notify(`Selamat datang di ruang kerja ${school.namaSekolah}`)
  }

  function handleScoreChange(kode: string, skor: number) {
    setState((prev) => {
      const indikator = prev.indikator.map((i) =>
        i.kode === kode ? { ...i, skor, capaianResmi: undefined } : i
      )
      return {
        ...prev,
        indikator,
        kosp: prev.kosp.bab1Custom
          ? prev.kosp
          : { ...prev.kosp, bab1: buildKospBab1(prev.school, indikator) },
      }
    })
  }

  async function handleUploadFile(file: File) {
    try {
      const parsed = await parseRaporFile(file, state.indikator)
      setState((prev) => ({
        ...prev,
        indikator: parsed.indikator,
        rekomendasiPrioritas:
          parsed.rekomendasiPrioritas.length > 0
            ? parsed.rekomendasiPrioritas
            : prev.rekomendasiPrioritas,
        raporMeta: parsed.meta,
        kosp: prev.kosp.bab1Custom
          ? prev.kosp
          : { ...prev.kosp, bab1: buildKospBab1(prev.school, parsed.indikator) },
      }))
      notify(
        parsed.updatedCount > 0 || parsed.rekomendasiPrioritas.length > 0
          ? `Impor berhasil: ${parsed.meta.totalIndikatorDibaca} indikator & ${parsed.rekomendasiPrioritas.length} rekomendasi prioritas terbaca.`
          : `File ${file.name} dibaca, namun tidak ditemukan baris indikator Rapor Pendidikan yang cocok.`
      )
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membaca file Rapor Pendidikan.'
      notify(msg)
    }
  }

  function handleApplyDetectedSchool(namaSekolah: string) {
    setState((prev) => {
      const nextSchool = { ...prev.school, namaSekolah }
      return {
        ...prev,
        school: nextSchool,
        kosp: prev.kosp.bab1Custom
          ? prev.kosp
          : { ...prev.kosp, bab1: buildKospBab1(nextSchool, prev.indikator) },
      }
    })
    notify(`Identitas sekolah diperbarui menjadi ${namaSekolah}.`)
  }

  function handleSyncPbd() {
    setState((prev) => {
      const result = generatePbdSync(
        prev.indikator,
        prev.rkjm,
        prev.rkt,
        prev.rkas,
        prev.rekomendasiPrioritas
      )
      const { addedRkjm, addedRkt, addedRkas, prioritasCount } = result.summary
      const totalAdded = addedRkjm + addedRkt + addedRkas
      notify(
        totalAdded > 0
          ? `Sinkron PBD selesai: +${addedRkjm} RKJM, +${addedRkt} RKT, +${addedRkas} RKAS.`
          : `${prioritasCount} rekomendasi prioritas sudah tersinkron di RKJM, RKT & RKAS.`
      )
      return {
        ...prev,
        rkjm: result.rkjm,
        rkt: result.rkt,
        rkas: result.rkas,
        kosp: prev.kosp.bab1Custom
          ? prev.kosp
          : { ...prev.kosp, bab1: buildKospBab1(prev.school, prev.indikator) },
      }
    })
  }

  function handleResetDemo() {
    const confirmed = window.confirm(
      'Reset seluruh data ke contoh demo awal? Perubahan yang sudah dibuat akan diganti.'
    )
    if (!confirmed) return
    setState(createInitialState(state.school, true))
    notify('Data berhasil dikembalikan ke data demo awal.')
  }

  function handleLogout() {
    setState((prev) => ({ ...prev, isLoggedIn: false }))
    setDrawerOpen(false)
  }

  function navigate(menu: NavMenuId) {
    setActiveMenu(menu)
    setDrawerOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (!state.isLoggedIn) {
    return <Onboarding initialSchool={state.school} onSubmit={handleLogin} />
  }

  const currentNav = ALL_NAV_ITEMS.find((i) => i.id === activeMenu) ?? ALL_NAV_ITEMS[0]

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand + Identitas Sekolah */}
      <div className="p-4 border-b border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-slate-900 leading-tight">SIM-KEPSEK</p>
              <p className="text-[11px] text-slate-500 font-medium">MVP Perencanaan</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Tutup menu navigasi"
            className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">
            Jenjang {state.school.jenjang} • {state.school.tahunAjaran}
          </p>
          <p className="text-xs font-bold text-slate-900 truncate">{state.school.namaSekolah}</p>
          <p className="text-[11px] text-slate-600 truncate">{state.school.namaKepsek}</p>
        </div>
      </div>

      {/* Daftar Menu */}
      <nav aria-label="Menu Utama" className="flex-1 overflow-y-auto p-3 space-y-3.5">
        {NAV_GROUPS.map((group) => (
          <div key={group.group} className="space-y-0.5">
            <p className="px-3 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.group}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive = activeMenu === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-11 lg:min-h-9 px-3 py-2.5 lg:py-2 rounded-xl text-sm font-semibold flex items-center gap-3 transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Utilitas Bawah */}
      <div className="p-3 border-t border-slate-100 space-y-1">
        <button
          type="button"
          onClick={handleResetDemo}
          className="w-full min-h-10 lg:min-h-9 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-2.5 transition-colors"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" aria-hidden="true" />
          Reset Data Demo
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-10 lg:min-h-9 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
        >
          <LogOut className="w-4 h-4 text-red-500" aria-hidden="true" />
          Ganti Sekolah / Keluar
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Desktop */}
      <aside className="no-print hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Drawer Mobile */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Area Konten */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="no-print sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu navigasi"
                className="lg:hidden min-w-11 min-h-11 inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 shrink-0"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-bold text-slate-900 truncate">
                  {currentNav.title}
                </h1>
                <p className="hidden sm:block text-xs text-slate-500 truncate">
                  {currentNav.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className="min-h-11 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 transition-colors shrink-0"
            >
              <Printer className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <span className="hidden sm:inline">Pratinjau & Cetak</span>
              <span className="sm:hidden">Cetak</span>
            </button>
          </div>
        </header>

        <main className="no-print flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {activeMenu === 'dashboard' && (
            <DashboardView state={state} onNavigate={navigate} onSyncPbd={handleSyncPbd} />
          )}

          {activeMenu === 'pbd' && (
            <RaporPbdView
              schoolName={state.school.namaSekolah}
              indikator={state.indikator}
              rekomendasiPrioritas={state.rekomendasiPrioritas}
              raporMeta={state.raporMeta}
              onScoreChange={handleScoreChange}
              onUploadFile={handleUploadFile}
              onApplyDetectedSchool={handleApplyDetectedSchool}
              onGenerateSync={handleSyncPbd}
            />
          )}

          {activeMenu === 'kalender' && (
            <KalenderView
              tahunAjaran={state.school.tahunAjaran}
              agenda={state.agenda}
              onAddAgenda={(item: Omit<AgendaKalender, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  agenda: [...prev.agenda, { ...item, id: makeId('ag') }],
                }))
                notify('Agenda ditambahkan ke Kalender Pendidikan.')
              }}
              onDeleteAgenda={(id: string) =>
                setState((prev) => ({
                  ...prev,
                  agenda: prev.agenda.filter((a) => a.id !== id),
                }))
              }
            />
          )}

          {activeMenu === 'rkjm' && (
            <RkjmView
              items={state.rkjm}
              onAdd={(item: Omit<ProgramRkjm, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  rkjm: [...prev.rkjm, { ...item, id: makeId('rkjm') }],
                }))
                notify('Program RKJM berhasil ditambahkan.')
              }}
              onToggleYear={(id: string, yearIndex: number) =>
                setState((prev) => ({
                  ...prev,
                  rkjm: prev.rkjm.map((r) => {
                    if (r.id !== id) return r
                    const nextTahun = [...r.tahun] as [boolean, boolean, boolean, boolean]
                    nextTahun[yearIndex] = !nextTahun[yearIndex]
                    return { ...r, tahun: nextTahun }
                  }),
                }))
              }
              onDelete={(id: string) =>
                setState((prev) => ({
                  ...prev,
                  rkjm: prev.rkjm.filter((r) => r.id !== id),
                }))
              }
            />
          )}

          {activeMenu === 'rkt' && (
            <RktView
              tahunAjaran={state.school.tahunAjaran}
              items={state.rkt}
              onAdd={(item: Omit<KegiatanRkt, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  rkt: [...prev.rkt, { ...item, id: makeId('rkt') }],
                }))
                notify('Kegiatan RKT berhasil ditambahkan.')
              }}
              onDelete={(id: string) =>
                setState((prev) => ({
                  ...prev,
                  rkt: prev.rkt.filter((r) => r.id !== id),
                }))
              }
            />
          )}

          {activeMenu === 'rkas' && (
            <RkasView
              paguBos={state.paguBos}
              items={state.rkas}
              onUpdatePagu={(paguBos: number) => {
                setState((prev) => ({ ...prev, paguBos }))
                notify('Pagu BOS Reguler diperbarui.')
              }}
              onAdd={(item: Omit<ItemRkas, 'id'>) => {
                setState((prev) => ({
                  ...prev,
                  rkas: [...prev.rkas, { ...item, id: makeId('rkas') }],
                }))
                notify('Rincian belanja RKAS ditambahkan.')
              }}
              onDelete={(id: string) =>
                setState((prev) => ({
                  ...prev,
                  rkas: prev.rkas.filter((r) => r.id !== id),
                }))
              }
            />
          )}

          {activeMenu === 'kosp' && (
            <KospView
              school={state.school}
              kosp={state.kosp}
              onUpdateKosp={(patch: Partial<KospData>) =>
                setState((prev) => ({ ...prev, kosp: { ...prev.kosp, ...patch } }))
              }
              onResetBab1Auto={() => {
                setState((prev) => ({
                  ...prev,
                  kosp: {
                    ...prev.kosp,
                    bab1: buildKospBab1(prev.school, prev.indikator),
                    bab1Custom: false,
                  },
                }))
                notify('BAB I KOSP disinkronkan ulang dari Rapor Pendidikan.')
              }}
              onPrintKosp={() => setPrintOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Modal Pratinjau & Cetak */}
      {printOpen && (
        <PrintModal
          state={state}
          initialSection={activeMenu}
          onClose={() => setPrintOpen(false)}
        />
      )}

      {/* Toast Notifikasi */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 right-4 left-4 sm:left-auto z-50 max-w-md bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
