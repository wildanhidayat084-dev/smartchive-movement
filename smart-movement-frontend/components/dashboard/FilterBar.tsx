'use client'

import { Download, RefreshCw, RotateCcw } from 'lucide-react'
import { CABANG_LIST, MONTHS_FULL } from '@/lib/dashboard/helpers'

type Props = {
  selectedYear: number
  selectedMonth: number | null
  selectedCabang: string
  availableYears: number[]
  loading?: boolean
  onYearChange: (y: number) => void
  onMonthChange: (m: number | null) => void
  onCabangChange: (c: string) => void
  onRefresh?: () => void
  onExport?: () => void
  onReset?: () => void
}

export default function FilterBar({
  selectedYear,
  selectedMonth,
  selectedCabang,
  availableYears,
  loading = false,
  onYearChange,
  onMonthChange,
  onCabangChange,
  onRefresh,
  onExport,
  onReset,
}: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 px-4 sm:px-5 py-4">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-2">
          <label htmlFor="filter-year" className="text-xs sm:text-sm font-medium text-slate-600">Tahun</label>
          <select
            id="filter-year"
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedYear}
            onChange={e => onYearChange(Number(e.target.value))}
          >
            {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filter-month" className="text-xs sm:text-sm font-medium text-slate-600">Bulan</label>
          <select
            id="filter-month"
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedMonth ?? ''}
            onChange={e => onMonthChange(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Semua Bulan</option>
            {MONTHS_FULL.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filter-cabang" className="text-xs sm:text-sm font-medium text-slate-600">Cabang</label>
          <select
            id="filter-cabang"
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedCabang}
            onChange={e => onCabangChange(e.target.value)}
          >
            <option value="ALL">Semua Cabang</option>
            {CABANG_LIST.map(c => <option key={c.code} value={c.code}>{c.code} – {c.name}</option>)}
          </select>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1 hidden sm:inline">
            Mode: <span className="font-semibold text-blue-600">{selectedMonth ? 'Bulanan' : 'Tahunan'}</span>
          </span>

          {onReset && selectedCabang !== 'ALL' && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Semua Cabang
            </button>
          )}

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}

          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
