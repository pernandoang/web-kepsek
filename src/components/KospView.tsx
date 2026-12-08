import { useState } from 'react'
import { Eye, FileEdit, Printer, RefreshCw } from 'lucide-react'
import type { KospData, SchoolIdentity } from '../types.ts'

interface KospViewProps {
  school: SchoolIdentity
  kosp: KospData
  onUpdateKosp: (patch: Partial<KospData>) => void
  onResetBab1Auto: () => void
  onPrintKosp: () => void
}

export function KospView({
  school,
  kosp,
  onUpdateKosp,
  onResetBab1Auto,
  onPrintKosp,
}: KospViewProps) {
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor')

  return (
    <div className="space-y-4">
      {/* Switch Editor / Pratinjau untuk Layar Mobile & Tablet agar tidak ramai */}
      <div className="xl:hidden flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
        <button
          type="button"
          onClick={() => setMobileTab('editor')}
          className={`flex-1 min-h-10 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
            mobileTab === 'editor'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileEdit className="w-4 h-4" aria-hidden="true" />
          Editor Bab I–V
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`flex-1 min-h-10 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
            mobileTab === 'preview'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          Pratinjau Dokumen
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editor KOSP */}
        <section
          className={`xl:col-span-6 space-y-5 ${
            mobileTab === 'preview' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                BAB I. Karakteristik Satuan Pendidikan
              </h3>
              <button
                type="button"
                onClick={onResetBab1Auto}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Sinkron dari Rapor PBD
              </button>
            </div>
            <textarea
              aria-label="BAB I Karakteristik Satuan Pendidikan"
              rows={5}
              value={kosp.bab1}
              onChange={(e) => onUpdateKosp({ bab1: e.target.value, bab1Custom: true })}
              className="w-full p-3 text-sm text-slate-800 border border-slate-300 rounded-xl leading-relaxed focus:border-blue-600"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              BAB II. Visi, Misi, dan Tujuan Satuan Pendidikan
            </h3>

            <div>
              <label htmlFor="kosp-visi" className="block text-xs font-semibold text-slate-700 mb-1">
                Visi Sekolah
              </label>
              <textarea
                id="kosp-visi"
                rows={2}
                value={kosp.visi}
                onChange={(e) => onUpdateKosp({ visi: e.target.value })}
                className="w-full p-3 text-sm text-slate-800 border border-slate-300 rounded-xl leading-relaxed focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="kosp-misi" className="block text-xs font-semibold text-slate-700 mb-1">
                Misi Sekolah
              </label>
              <textarea
                id="kosp-misi"
                rows={4}
                value={kosp.misi}
                onChange={(e) => onUpdateKosp({ misi: e.target.value })}
                className="w-full p-3 text-sm text-slate-800 border border-slate-300 rounded-xl leading-relaxed focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="kosp-tujuan" className="block text-xs font-semibold text-slate-700 mb-1">
                Tujuan Satuan Pendidikan
              </label>
              <textarea
                id="kosp-tujuan"
                rows={3}
                value={kosp.tujuan}
                onChange={(e) => onUpdateKosp({ tujuan: e.target.value })}
                className="w-full p-3 text-sm text-slate-800 border border-slate-300 rounded-xl leading-relaxed focus:border-blue-600"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              BAB III & IV. Pengorganisasian & Perencanaan Pembelajaran
            </h3>
            <textarea
              aria-label="BAB III dan IV Pengorganisasian Pembelajaran"
              rows={4}
              value={kosp.bab34}
              onChange={(e) => onUpdateKosp({ bab34: e.target.value })}
              className="w-full p-3 text-sm text-slate-800 border border-slate-300 rounded-xl leading-relaxed focus:border-blue-600"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              BAB V. Pendampingan, Evaluasi, dan Pengembangan Profesional
            </h3>
            <textarea
              aria-label="BAB V Pendampingan dan Evaluasi"
              rows={4}
              value={kosp.bab5}
              onChange={(e) => onUpdateKosp({ bab5: e.target.value })}
              className="w-full p-3 text-sm text-slate-800 border border-slate-300 rounded-xl leading-relaxed focus:border-blue-600"
            />
          </div>
        </section>

        {/* Pratinjau Dokumen Formal KOSP */}
        <section
          className={`xl:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden xl:sticky xl:top-20 ${
            mobileTab === 'editor' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-slate-900">Pratinjau Dokumen KOSP</span>
            <button
              type="button"
              onClick={onPrintKosp}
              className="min-h-10 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Cetak KOSP Lengkap
            </button>
          </div>

          <article className="p-6 sm:p-8 space-y-5 text-sm text-slate-800 leading-relaxed max-h-[75vh] overflow-y-auto">
            {/* Kop Surat Resmi */}
            <header className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                {school.dinasPendidikan || 'DINAS PENDIDIKAN'}
              </p>
              <h4 className="text-lg font-extrabold uppercase text-slate-900">
                {school.namaSekolah}
              </h4>
              <p className="text-xs text-slate-600">
                {school.alamat || 'Alamat Sekolah'} • NPSN: {school.npsn}
              </p>
            </header>

            <div className="text-center py-1">
              <p className="font-bold uppercase text-slate-900">
                Kurikulum Operasional Satuan Pendidikan (KOSP)
              </p>
              <p className="text-xs font-semibold text-slate-600">
                Tahun Ajaran {school.tahunAjaran}
              </p>
            </div>

            <div className="space-y-2">
              <h5 className="font-bold text-slate-900 uppercase text-xs tracking-wide">
                BAB I. Karakteristik Satuan Pendidikan
              </h5>
              <p className="whitespace-pre-line">{kosp.bab1}</p>
            </div>

            <div className="space-y-2">
              <h5 className="font-bold text-slate-900 uppercase text-xs tracking-wide">
                BAB II. Visi, Misi & Tujuan
              </h5>
              <p className="italic font-medium text-slate-900">“{kosp.visi}”</p>
              <p className="whitespace-pre-line">{kosp.misi}</p>
              <p className="whitespace-pre-line">{kosp.tujuan}</p>
            </div>

            <div className="space-y-2">
              <h5 className="font-bold text-slate-900 uppercase text-xs tracking-wide">
                BAB III & IV. Pengorganisasian & Perencanaan Pembelajaran
              </h5>
              <p className="whitespace-pre-line">{kosp.bab34}</p>
            </div>

            <div className="space-y-2">
              <h5 className="font-bold text-slate-900 uppercase text-xs tracking-wide">
                BAB V. Pendampingan, Evaluasi & Pengembangan Profesional
              </h5>
              <p className="whitespace-pre-line">{kosp.bab5}</p>
            </div>

            <footer className="pt-6 flex justify-end">
              <div className="text-left text-xs space-y-12">
                <p>Kepala {school.namaSekolah},</p>
                <div>
                  <p className="font-bold text-slate-900 underline">{school.namaKepsek}</p>
                  {school.nipKepsek && <p className="text-slate-600">NIP. {school.nipKepsek}</p>}
                </div>
              </div>
            </footer>
          </article>
        </section>
      </div>
    </div>
  )
}
