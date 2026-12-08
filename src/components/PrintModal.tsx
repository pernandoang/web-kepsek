import { useEffect, useState } from 'react'
import { Printer, X } from 'lucide-react'
import type { AppState, NavMenuId } from '../types.ts'
import { calcRkasSummary, formatRupiah, getEffectiveCapaian } from '../data/defaults.ts'

interface PrintModalProps {
  state: AppState
  initialSection: NavMenuId
  onClose: () => void
}

type PrintDocType = 'pbd' | 'kalender' | 'rkjm' | 'rkt' | 'rkas' | 'kosp'

const DOC_TABS: { id: PrintDocType; label: string }[] = [
  { id: 'kosp', label: 'KOSP' },
  { id: 'pbd', label: 'Rapor PBD' },
  { id: 'kalender', label: 'Kalender' },
  { id: 'rkjm', label: 'RKJM' },
  { id: 'rkt', label: 'RKT' },
  { id: 'rkas', label: 'RKAS' },
]

export function PrintModal({ state, initialSection, onClose }: PrintModalProps) {
  const defaultDoc: PrintDocType = initialSection === 'dashboard' ? 'kosp' : initialSection
  const [docType, setDocType] = useState<PrintDocType>(defaultDoc)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const { school } = state
  const rkas = calcRkasSummary(state.paguBos, state.rkas)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau dan Cetak Dokumen"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
    >
      <div className="print-sheet bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Toolbar (hidden saat print) */}
        <div className="no-print px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="flex flex-wrap items-center gap-1.5">
            {DOC_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDocType(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  docType === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-10 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Cetak / Simpan PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau cetak"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Lembar Dokumen Resmi */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-6 text-sm text-slate-800 leading-relaxed">
          {/* Kop Surat */}
          <header className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {school.dinasPendidikan || 'DINAS PENDIDIKAN'}
            </p>
            <h2 className="text-xl font-extrabold uppercase text-slate-900">
              {school.namaSekolah}
            </h2>
            <p className="text-xs text-slate-600">
              {school.alamat || 'Alamat Satuan Pendidikan'} • NPSN: {school.npsn} • Jenjang{' '}
              {school.jenjang}
            </p>
          </header>

          {docType === 'kosp' && (
            <div className="space-y-5">
              <div className="text-center">
                <h3 className="font-bold uppercase text-base text-slate-900">
                  Kurikulum Operasional Satuan Pendidikan (KOSP)
                </h3>
                <p className="text-xs text-slate-600">Tahun Ajaran {school.tahunAjaran}</p>
              </div>
              <section className="space-y-1.5">
                <h4 className="font-bold uppercase text-xs text-slate-900">
                  BAB I. Karakteristik Satuan Pendidikan
                </h4>
                <p className="whitespace-pre-line">{state.kosp.bab1}</p>
              </section>
              <section className="space-y-1.5">
                <h4 className="font-bold uppercase text-xs text-slate-900">
                  BAB II. Visi, Misi & Tujuan
                </h4>
                <p className="italic font-medium">“{state.kosp.visi}”</p>
                <p className="whitespace-pre-line">{state.kosp.misi}</p>
                <p className="whitespace-pre-line">{state.kosp.tujuan}</p>
              </section>
              <section className="space-y-1.5">
                <h4 className="font-bold uppercase text-xs text-slate-900">
                  BAB III & IV. Pengorganisasian & Perencanaan Pembelajaran
                </h4>
                <p className="whitespace-pre-line">{state.kosp.bab34}</p>
              </section>
              <section className="space-y-1.5">
                <h4 className="font-bold uppercase text-xs text-slate-900">
                  BAB V. Pendampingan, Evaluasi & Pengembangan Profesional
                </h4>
                <p className="whitespace-pre-line">{state.kosp.bab5}</p>
              </section>
            </div>
          )}

          {docType === 'pbd' && (
            <div className="space-y-4">
              <h3 className="text-center font-bold uppercase text-base text-slate-900">
                Matriks Analisis Rapor Pendidikan (PBD) — {school.tahunAjaran}
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-2 text-left">Indikator</th>
                    <th className="border border-slate-300 p-2 text-center">Skor</th>
                    <th className="border border-slate-300 p-2 text-center">Capaian</th>
                    <th className="border border-slate-300 p-2 text-left">Rekomendasi Benahi</th>
                  </tr>
                </thead>
                <tbody>
                  {state.indikator.map((i) => (
                    <tr key={i.kode}>
                      <td className="border border-slate-300 p-2 font-semibold">
                        {i.kode} {i.nama}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">{i.skor}</td>
                      <td className="border border-slate-300 p-2 text-center">
                        {getEffectiveCapaian(i)}
                      </td>
                      <td className="border border-slate-300 p-2">{i.rekomendasi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {docType === 'kalender' && (
            <div className="space-y-4">
              <h3 className="text-center font-bold uppercase text-base text-slate-900">
                Agenda Kalender Pendidikan — {school.tahunAjaran}
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-2 text-left w-32">Tanggal</th>
                    <th className="border border-slate-300 p-2 text-left w-32">Kategori</th>
                    <th className="border border-slate-300 p-2 text-left">Kegiatan</th>
                  </tr>
                </thead>
                <tbody>
                  {[...state.agenda]
                    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
                    .map((a) => (
                      <tr key={a.id}>
                        <td className="border border-slate-300 p-2">{a.tanggal}</td>
                        <td className="border border-slate-300 p-2 uppercase">{a.jenis}</td>
                        <td className="border border-slate-300 p-2">{a.nama}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {docType === 'rkjm' && (
            <div className="space-y-4">
              <h3 className="text-center font-bold uppercase text-base text-slate-900">
                Rencana Kerja Jangka Menengah (RKJM 4 Tahun)
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-2 text-left">Standar (SNP)</th>
                    <th className="border border-slate-300 p-2 text-left">Program Strategis</th>
                    <th className="border border-slate-300 p-2 text-left">Target 4 Tahun</th>
                    <th className="border border-slate-300 p-2 text-center">Th 1–4</th>
                  </tr>
                </thead>
                <tbody>
                  {state.rkjm.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 p-2">{r.standar}</td>
                      <td className="border border-slate-300 p-2 font-semibold">{r.program}</td>
                      <td className="border border-slate-300 p-2">{r.target}</td>
                      <td className="border border-slate-300 p-2 text-center">
                        {r.tahun.map((t, idx) => (t ? `Th${idx + 1}` : null)).filter(Boolean).join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {docType === 'rkt' && (
            <div className="space-y-4">
              <h3 className="text-center font-bold uppercase text-base text-slate-900">
                Rencana Kerja Tahunan (RKT) — {school.tahunAjaran}
              </h3>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-2 text-left">Akar Masalah</th>
                    <th className="border border-slate-300 p-2 text-left">Kegiatan Benahi</th>
                    <th className="border border-slate-300 p-2 text-left">Jadwal</th>
                    <th className="border border-slate-300 p-2 text-left">PJ</th>
                  </tr>
                </thead>
                <tbody>
                  {state.rkt.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 p-2">{r.akarMasalah}</td>
                      <td className="border border-slate-300 p-2 font-semibold">{r.kegiatan}</td>
                      <td className="border border-slate-300 p-2">{r.jadwal}</td>
                      <td className="border border-slate-300 p-2">{r.penanggungJawab}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {docType === 'rkas' && (
            <div className="space-y-4">
              <h3 className="text-center font-bold uppercase text-base text-slate-900">
                Rencana Kegiatan dan Anggaran Sekolah (RKAS) — {school.tahunAjaran}
              </h3>
              <p className="text-xs text-slate-600">
                Pagu BOS: <strong>{formatRupiah(state.paguBos)}</strong> • Total Belanja:{' '}
                <strong>{formatRupiah(rkas.totalBelanja)}</strong> • Sisa Saldo:{' '}
                <strong>{formatRupiah(rkas.sisaSaldo)}</strong>
              </p>
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-2 text-left">Komponen BOS</th>
                    <th className="border border-slate-300 p-2 text-left">Uraian Belanja</th>
                    <th className="border border-slate-300 p-2 text-right">Vol</th>
                    <th className="border border-slate-300 p-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {state.rkas.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-300 p-2">{r.komponen}</td>
                      <td className="border border-slate-300 p-2">{r.uraian}</td>
                      <td className="border border-slate-300 p-2 text-right">
                        {r.volume} {r.satuan}
                      </td>
                      <td className="border border-slate-300 p-2 text-right font-semibold">
                        {formatRupiah(r.volume * r.hargaSatuan)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tanda Tangan Kepala Sekolah */}
          <footer className="pt-8 flex justify-end">
            <div className="text-xs space-y-14 min-w-52">
              <p>Mengetahui,<br />Kepala {school.namaSekolah}</p>
              <div>
                <p className="font-bold text-slate-900 underline">{school.namaKepsek}</p>
                {school.nipKepsek && <p className="text-slate-600">NIP. {school.nipKepsek}</p>}
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}
