import { KpiData } from '@/lib/dashboard/types'
import { MONTHS_FULL } from '@/lib/dashboard/helpers'

type Props = {
  kpi: KpiData
  selectedYear: number
  selectedMonth: number | null
  selectedCabang: string
}

export default function KpiCards({ kpi, selectedYear, selectedMonth, selectedCabang }: Props) {
  const hasFuture = kpi.futureSlots > 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <p className="text-sm font-medium text-slate-500">
            Coverage {selectedMonth ? `${MONTHS_FULL[selectedMonth - 1]} ` : ''}{selectedYear}
            {selectedCabang !== 'ALL' ? ` · ${selectedCabang}` : ''}
          </p>
          {hasFuture && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-medium">
              s.d. hari ini
            </span>
          )}
        </div>
        <div className="text-4xl font-bold text-blue-600 mb-2">{kpi.pct}%</div>
        <div className="w-full bg-slate-100 rounded-full h-2 mb-1.5">
          <div className="bg-blue-500 h-2 rounded-full transition-all duration-300" style={{ width: `${kpi.pct}%` }} />
        </div>
        <p className="text-xs text-slate-400">
          {kpi.dueTotal > 0
            ? `${kpi.dueCovered} dari ${kpi.dueTotal} slot jatuh tempo`
            : `${kpi.covered} dari ${kpi.total} slot periode`}
          {hasFuture && kpi.dueTotal > 0 ? ` (${kpi.total} total periode)` : ''}
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <p className="text-sm font-medium text-slate-500 mb-2">Data Belum Lengkap</p>
        <div className={`text-4xl font-bold mb-1 ${kpi.missing.length === 0 ? 'text-emerald-600' : 'text-red-500'}`}>
          {kpi.missing.length}
        </div>
        <p className="text-xs text-slate-400">
          {kpi.missing.length === 0
            ? 'Tidak ada slot kosong s.d. hari ini'
            : `slot data kosong${hasFuture ? ' (s.d. hari ini)' : ''}`}
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <p className="text-sm font-medium text-slate-500 mb-2">Data Lengkap</p>
        <div className="text-4xl font-bold text-emerald-600 mb-1">{kpi.covered}</div>
        <p className="text-xs text-slate-400">file movement tersimpan pada periode</p>
      </div>
    </div>
  )
}
