'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { PreviewData } from '@/lib/upload/useExcelPreview'

const NAVY = '#0A1628'
const SKY = '#1E90FF'
const TEXT_MUTED = '#94A3B8'
const PAGE_SIZE = 50

type Props = {
  preview: PreviewData
  fileName: string
  expectedDate?: string
  formComplete: boolean
  onConfirm: () => void
  onCancel: () => void
  uploading: boolean
}

export default function ExcelPreview({
  preview,
  fileName,
  expectedDate,
  formComplete,
  onConfirm,
  onCancel,
  uploading,
}: Props) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const liveDateMatch = expectedDate && preview.dateInFile
    ? preview.dateInFile === expectedDate
    : preview.dateMatch

  const canUpload = preview.isValid && liveDateMatch !== false && formComplete

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return preview.rows
    return preview.rows.filter(r => r.some(cell => cell.toLowerCase().includes(q)))
  }, [preview.rows, search])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filteredRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function getUploadLabel() {
    if (uploading) return 'Mengupload...'
    if (!preview.isValid) return 'Format Tidak Valid'
    if (liveDateMatch === false) return 'Tanggal Tidak Cocok'
    if (!formComplete) return 'Lengkapi Form Dulu'
    return 'Konfirmasi & Upload'
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold" style={{ color: NAVY }}>
              {fileName}
            </p>
            <p className="text-xs mt-0.5" style={{ color: TEXT_MUTED }}>
              {preview.totalRows} baris · {preview.headers.length} kolom
              {preview.headerRowIndex > 0 && (
                <span className="ml-2 text-blue-500">
                  (header di baris {preview.headerRowIndex + 1})
                </span>
              )}
            </p>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${
            preview.isValid
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-600 border border-red-200'
          }`}>
            {preview.isValid ? 'Format Valid' : 'Format Tidak Valid'}
          </span>
        </div>

        {/* Date verification */}
        <div className={`p-3 rounded-xl border ${
          liveDateMatch === true ? 'bg-emerald-50 border-emerald-200' :
          liveDateMatch === false ? 'bg-red-50 border-red-200' :
          'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="text-xs font-semibold" style={{ color: NAVY }}>
                Verifikasi Tanggal
              </p>
              <p className="text-xs mt-0.5" style={{ color: TEXT_MUTED }}>
                Di file: <span className="font-medium" style={{ color: NAVY }}>
                  {preview.dateInFile ?? 'Tidak ditemukan'}
                </span>
                {expectedDate && (
                  <> · Input: <span className="font-medium" style={{ color: NAVY }}>{expectedDate}</span></>
                )}
              </p>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              liveDateMatch === true ? 'bg-emerald-100 text-emerald-700' :
              liveDateMatch === false ? 'bg-red-100 text-red-700' :
              'bg-slate-200 text-slate-600'
            }`}>
              {liveDateMatch === true ? 'Cocok' :
               liveDateMatch === false ? 'Tidak Cocok' :
               'Belum terverifikasi'}
            </span>
          </div>
          {liveDateMatch === false && (
            <p className="text-xs text-red-600 mt-2">
              Tanggal di dalam file tidak sesuai dengan Tanggal File yang dipilih. Periksa kembali.
            </p>
          )}
        </div>

        {/* Missing columns */}
        {!preview.isValid && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200">
            <p className="text-xs font-semibold text-red-700 mb-1.5">
              Kolom wajib tidak ditemukan:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {preview.missingColumns.map(col => (
                <span key={col} className="text-xs px-2 py-0.5 rounded-md bg-red-100 text-red-600 font-medium uppercase">
                  {col}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Valid columns */}
        {preview.isValid && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs font-semibold text-emerald-700 mb-1.5">
              Kolom ditemukan ({preview.headers.length}):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {preview.headers.map(col => (
                <span key={col} className="text-xs px-2 py-0.5 rounded-md bg-white text-emerald-700 font-medium border border-emerald-200">
                  {col}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Data table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold" style={{ color: NAVY }}>Preview Data</p>
            <p className="text-xs" style={{ color: TEXT_MUTED }}>
              {filteredRows.length} baris{search ? ` (dari ${preview.totalRows})` : ''}
            </p>
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Cari baris di preview..."
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-auto max-h-96">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-slate-400 w-10">#</th>
                {preview.headers.map((h, i) => (
                  <th key={i} className="px-3 py-2 text-left font-semibold whitespace-nowrap" style={{ color: NAVY }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {pageRows.map((row, ri) => {
                const rowNumber = (safePage - 1) * PAGE_SIZE + ri + 1
                return (
                  <tr key={rowNumber} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-slate-400 font-mono">{rowNumber}</td>
                    {preview.headers.map((_, ci) => (
                      <td
                        key={ci}
                        className="px-3 py-2 whitespace-nowrap max-w-36 truncate"
                        style={{ color: row[ci] ? NAVY : TEXT_MUTED }}
                        title={row[ci] || '-'}
                      >
                        {row[ci] || <span className="text-slate-300">—</span>}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
            <span>Hal {safePage} / {totalPages}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={uploading}
          className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
        >
          Ganti File
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={!canUpload || uploading}
          className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          style={{ background: canUpload ? `linear-gradient(135deg, ${SKY}, #0055CC)` : '#CBD5E1' }}
        >
          {uploading && (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {getUploadLabel()}
        </button>
      </div>
    </div>
  )
}
