'use client'

import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { Download, Search, X, FileSpreadsheet, Plane, Building2 } from 'lucide-react'
import { downloadStorageFile, fetchStorageFileBuffer } from '@/lib/files/download'
import { getCabangName } from '@/lib/dashboard/helpers'

export type PreviewTargetFile = {
  id: string
  nama_file: string
  file_tanggal: string
  cabang: string
  storage_path: string
  uploaded_at: string
}

type Props = {
  file: PreviewTargetFile
  onClose: () => void
}

type ParsedSheet = {
  sheetNames: string[]
  activeSheet: string
  headers: string[]
  rows: string[][]
  uniqueOperators: number
  uniqueAircraft: number
}

const HEADER_KEYWORDS = [
  'tanggal', 'acid', 'adep', 'ades', 'a-reg',
  'rute', 'eobt', 'atd', 'eta', 'ata',
]

function parseWorkbookSheet(wb: XLSX.WorkBook, sheetName: string): ParsedSheet {
  const sheet = wb.Sheets[sheetName]
  const raw = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    raw: false,
  }) as string[][]

  if (!raw || raw.length === 0) {
    return {
      sheetNames: wb.SheetNames,
      activeSheet: sheetName,
      headers: [],
      rows: [],
      uniqueOperators: 0,
      uniqueAircraft: 0,
    }
  }

  let headerRowIndex = 0
  for (let i = 0; i < Math.min(raw.length, 20); i++) {
    const rowLower = raw[i].map(cell => String(cell).toLowerCase().trim())
    const matchCount = HEADER_KEYWORDS.filter(kw =>
      rowLower.some(cell => cell.includes(kw))
    ).length
    if (matchCount >= 3) {
      headerRowIndex = i
      break
    }
  }

  const headerIndices: number[] = []
  const headers: string[] = []
  raw[headerRowIndex].forEach((cell, idx) => {
    const val = String(cell).trim()
    if (val !== '') {
      headerIndices.push(idx)
      headers.push(val)
    }
  })

  const rows = raw
    .slice(headerRowIndex + 1)
    .filter(row => row.some(cell => String(cell).trim() !== ''))
    .map(row => headerIndices.map(ci => String(row[ci] ?? '').trim()))

  const lowerHeaders = headers.map(h => h.toLowerCase())
  const oprIdx = lowerHeaders.findIndex(h => h === 'opr' || h.includes('operator'))
  const acidIdx = lowerHeaders.findIndex(h => h.includes('acid') || h.includes('a-reg'))

  const operators = new Set<string>()
  const aircrafts = new Set<string>()
  rows.forEach(r => {
    if (oprIdx !== -1 && r[oprIdx]) operators.add(r[oprIdx])
    if (acidIdx !== -1 && r[acidIdx]) aircrafts.add(r[acidIdx])
  })

  return {
    sheetNames: wb.SheetNames,
    activeSheet: sheetName,
    headers,
    rows,
    uniqueOperators: operators.size,
    uniqueAircraft: aircrafts.size,
  }
}

const PAGE_SIZE = 50

export default function FilePreviewModal({ file, onClose }: Props) {
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null)
  const [activeSheet, setActiveSheet] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError(null)
      const res = await fetchStorageFileBuffer(file.storage_path)
      if (!active) return
      if (res.error || !res.buffer) {
        setError(res.error || 'Gagal memuat file')
        setLoading(false)
        return
      }
      try {
        const wb = XLSX.read(res.buffer, { type: 'array' })
        if (wb.SheetNames.length === 0) {
          setError('Workbook tidak memiliki sheet')
        } else {
          setWorkbook(wb)
          setActiveSheet(wb.SheetNames[0])
        }
      } catch (err) {
        setError('Gagal membaca isi Excel: ' + String(err))
      }
      setLoading(false)
    }
    load()
    return () => { active = false }
  }, [file.storage_path])

  const parsed = useMemo(() => {
    if (!workbook || !activeSheet) return null
    return parseWorkbookSheet(workbook, activeSheet)
  }, [workbook, activeSheet])

  const filteredRows = useMemo(() => {
    if (!parsed) return []
    const q = search.trim().toLowerCase()
    if (!q) return parsed.rows
    return parsed.rows.filter(r => r.some(cell => cell.toLowerCase().includes(q)))
  }, [parsed, search])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filteredRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  async function handleDownload() {
    setDownloading(true)
    const res = await downloadStorageFile(file.storage_path, file.nama_file)
    if (!res.ok && res.error) {
      setError(res.error)
    }
    setDownloading(false)
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-slate-50/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-800 truncate">{file.nama_file}</h2>
              <p className="text-xs text-slate-500 truncate">
                {file.cabang} ({getCabangName(file.cabang)}) · Tanggal data: {file.file_tanggal}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {downloading ? 'Mengunduh...' : 'Download'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup preview"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">Memuat preview Excel...</p>
            <p className="text-xs text-slate-400 mt-1">Mengambil file dari cloud storage</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600 font-medium">{error}</p>
          </div>
        ) : parsed ? (
          <>
            {/* Stats + Sheet Tabs + Search */}
            <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-medium">
                  <Plane className="w-3.5 h-3.5" />
                  {parsed.rows.length} movement
                </span>
                {parsed.uniqueAircraft > 0 && (
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-medium">
                    {parsed.uniqueAircraft} flight/reg unik
                  </span>
                )}
                {parsed.uniqueOperators > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-medium">
                    <Building2 className="w-3.5 h-3.5" />
                    {parsed.uniqueOperators} operator
                  </span>
                )}
                {parsed.sheetNames.length > 1 && (
                  <select
                    value={activeSheet}
                    onChange={e => {
                      setActiveSheet(e.target.value)
                      setPage(1)
                    }}
                    className="text-xs border border-slate-200 rounded-lg px-2.5 py-1 text-slate-700 bg-white"
                  >
                    {parsed.sheetNames.map(name => (
                      <option key={name} value={name}>Sheet: {name}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={e => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Cari flight, reg, rute..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-auto">
              {parsed.headers.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-400">
                  Sheet ini kosong.
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 z-10">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold text-slate-400 w-10">#</th>
                      {parsed.headers.map((h, i) => (
                        <th key={i} className="px-3 py-2 text-left font-semibold text-slate-700 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pageRows.length === 0 ? (
                      <tr>
                        <td colSpan={parsed.headers.length + 1} className="px-4 py-8 text-center text-slate-400">
                          Tidak ada baris yang cocok dengan pencarian &ldquo;{search}&rdquo;
                        </td>
                      </tr>
                    ) : (
                      pageRows.map((row, ri) => {
                        const rowNumber = (safePage - 1) * PAGE_SIZE + ri + 1
                        return (
                          <tr key={rowNumber} className="hover:bg-blue-50/40">
                            <td className="px-3 py-2 text-slate-400 font-mono">{rowNumber}</td>
                            {parsed.headers.map((_, ci) => (
                              <td
                                key={ci}
                                className="px-3 py-2 whitespace-nowrap max-w-44 truncate text-slate-700"
                                title={row[ci] || '-'}
                              >
                                {row[ci] || <span className="text-slate-300">—</span>}
                              </td>
                            ))}
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination Footer */}
            <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Menampilkan {pageRows.length} dari {filteredRows.length} baris
                {search ? ` (total ${parsed.rows.length})` : ''}
              </span>
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    Sebelumnya
                  </button>
                  <span className="font-medium text-slate-700">
                    Hal {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    Berikutnya
                  </button>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
