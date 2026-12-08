import { useState, type FormEvent } from 'react'
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  FileSpreadsheet,
  GraduationCap,
  Sparkles,
} from 'lucide-react'
import type { Jenjang, SchoolIdentity } from '../types.ts'
import { DEMO_SCHOOL } from '../data/defaults.ts'

interface OnboardingProps {
  initialSchool: SchoolIdentity
  onSubmit: (school: SchoolIdentity) => void
}

const JENJANG_OPTIONS: { value: Jenjang; label: string }[] = [
  { value: 'SD', label: 'SD / Sederajat' },
  { value: 'SMP', label: 'SMP / Sederajat' },
  { value: 'SMA', label: 'SMA / Sederajat' },
  { value: 'SMK', label: 'SMK / Sederajat' },
]

const TAHUN_OPTIONS = ['2025/2026', '2026/2027', '2027/2028']

export function Onboarding({ initialSchool, onSubmit }: OnboardingProps) {
  const [form, setForm] = useState<SchoolIdentity>(initialSchool)
  const [error, setError] = useState('')

  function handleChange<K extends keyof SchoolIdentity>(key: K, value: SchoolIdentity[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (error) setError('')
  }

  function handleFillDemo() {
    setForm({ ...DEMO_SCHOOL })
    setError('')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.namaSekolah.trim() || !form.npsn.trim() || !form.namaKepsek.trim()) {
      setError('Mohon lengkapi Nama Satuan Pendidikan, NPSN, dan Nama Kepala Sekolah.')
      return
    }
    onSubmit({
      ...form,
      namaSekolah: form.namaSekolah.trim(),
      npsn: form.npsn.trim(),
      namaKepsek: form.namaKepsek.trim(),
      nipKepsek: form.nipKepsek.trim(),
      alamat: form.alamat.trim(),
      dinasPendidikan: form.dinasPendidikan.trim(),
    })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">SIM-KEPSEK</p>
              <p className="text-xs text-slate-500 leading-tight">Perencanaan Satuan Pendidikan</p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
            PBD & Kurikulum Merdeka
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Ringkasan Nilai Produk */}
          <section className="lg:col-span-5 space-y-6 lg:pt-4">
            <div className="space-y-3">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
                Ruang Kerja Kepala Sekolah
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Dari Rapor Pendidikan Menjadi Dokumen Sekolah Siap Cetak.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Susun <strong>Kalender Pendidikan, RKJM (4 Tahun), RKT, RKAS (Dana BOS)</strong>,
                hingga <strong>KOSP</strong> dalam satu alur terpadu yang ringkas dan tersimpan
                otomatis.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Analisis PBD (IRB)</h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Identifikasi akar masalah & turunkan rekomendasi otomatis.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <CalendarDays className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Kalender & KOSP</h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Hitung hari efektif dan susun Bab I–V KOSP siap cetak.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">RKJM, RKT & RKAS BOS</h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Pantau program strategis 8 SNP hingga serapan anggaran BOS.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Form Masuk Ruang Kerja */}
          <section className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-7 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Masuk Ruang Kerja Kepala Sekolah
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Identitas sekolah otomatis dipasang pada kop surat & seluruh dokumen.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors shrink-0 min-h-10"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Isi Cepat Demo
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="namaSekolah" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Satuan Pendidikan <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="namaSekolah"
                    type="text"
                    required
                    value={form.namaSekolah}
                    onChange={(e) => handleChange('namaSekolah', e.target.value)}
                    placeholder="Contoh: SMP Negeri 1 Nusantara"
                    className="w-full min-h-11 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="npsn" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    NPSN <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="npsn"
                    type="text"
                    inputMode="numeric"
                    required
                    value={form.npsn}
                    onChange={(e) => handleChange('npsn', e.target.value)}
                    placeholder="Contoh: 20401234"
                    className="w-full min-h-11 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="jenjang" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Jenjang Pendidikan <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="jenjang"
                    value={form.jenjang}
                    onChange={(e) => handleChange('jenjang', e.target.value as Jenjang)}
                    className="w-full min-h-11 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:border-blue-600 transition-colors"
                  >
                    {JENJANG_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="tahunAjaran" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tahun Ajaran Aktif <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="tahunAjaran"
                    value={form.tahunAjaran}
                    onChange={(e) => handleChange('tahunAjaran', e.target.value)}
                    className="w-full min-h-11 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:border-blue-600 transition-colors"
                  >
                    {TAHUN_OPTIONS.map((th) => (
                      <option key={th} value={th}>
                        {th}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="namaKepsek" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Kepala Sekolah <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="namaKepsek"
                    type="text"
                    required
                    value={form.namaKepsek}
                    onChange={(e) => handleChange('namaKepsek', e.target.value)}
                    placeholder="Contoh: Dr. Budi Santoso, M.Pd."
                    className="w-full min-h-11 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="nipKepsek" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    NIP Kepala Sekolah
                  </label>
                  <input
                    id="nipKepsek"
                    type="text"
                    value={form.nipKepsek}
                    onChange={(e) => handleChange('nipKepsek', e.target.value)}
                    placeholder="19780512 200312 1 004"
                    className="w-full min-h-11 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="dinasPendidikan" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Dinas Pendidikan Kab/Kota
                  </label>
                  <input
                    id="dinasPendidikan"
                    type="text"
                    value={form.dinasPendidikan}
                    onChange={(e) => handleChange('dinasPendidikan', e.target.value)}
                    placeholder="Dinas Pendidikan Kota Nusantara"
                    className="w-full min-h-11 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 transition-colors"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="alamat" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Alamat Sekolah
                  </label>
                  <input
                    id="alamat"
                    type="text"
                    value={form.alamat}
                    onChange={(e) => handleChange('alamat', e.target.value)}
                    placeholder="Jl. Pendidikan No. 45, Kota Nusantara"
                    className="w-full min-h-11 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-blue-600 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-12 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-xs transition-colors"
              >
                <BookOpenCheck className="w-4 h-4" aria-hidden="true" />
                Masuk ke Dashboard Kepala Sekolah
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 px-4">
        SIM-KEPSEK MVP — Sistem Manajemen Perencanaan Satuan Pendidikan (Auto-save lokal di browser)
      </footer>
    </div>
  )
}
