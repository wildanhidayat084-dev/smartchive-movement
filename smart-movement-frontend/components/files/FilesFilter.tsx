'use client'

import { FileFilter } from '@/lib/files/types'
import { CABANG_LIST, MONTHS_FULL } from '@/lib/dashboard/helpers'

type Props = {
  filter: FileFilter
  availableYears: number[]
  onChange: (filter: FileFilter) => void
}

export default function FilesFilter({ filter, availableYears, onChange }: Props) {
  const hasActiveFilter =
    filter.search !== '' ||
    filter.cabang !== 'ALL' ||
    filter.year !== '' ||
    filter.month !== ''

  function update(key: keyof FileFilter, value: string) {
    onChange({ ...filter, [key]: value })
  }

  function reset() {
    onChange({ search: '', cabang: 'ALL', year: '', month: '' })
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex flex-wrap gap-3">

        {/* Search */}
        <div className="flex-1 min-w-48">
          <input
            type="text"
            placeholder="Cari nama file, cabang, tanggal..."
            value={filter.search}
            onChange={e => update('search', e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Filter Cabang */}
        <select
          value={filter.cabang}
          onChange={e => update('cabang', e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="ALL">Semua Cabang</option>
          {CABANG_LIST.map(c => (
            <option key={c.code} value={c.code}>{c.code} – {c.name}</option>
          ))}
        </select>

        {/* Filter Tahun */}
        <select
          value={filter.year}
          onChange={e => update('year', e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Semua Tahun</option>
          {availableYears.map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>

        {/* Filter Bulan */}
        <select
          value={filter.month}
          onChange={e => update('month', e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Semua Bulan</option>
          {MONTHS_FULL.map((m, i) => (
            <option key={i} value={i + 1}>{m}</option>
          ))}
        </select>

        {/* Reset */}
        {hasActiveFilter && (
          <button
            onClick={reset}
            className="text-sm text-red-500 hover:text-red-700 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            Reset Filter
          </button>
        )}

      </div>
    </div>
  )
}