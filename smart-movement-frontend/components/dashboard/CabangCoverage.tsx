import { CabangCoverageItem } from '@/lib/dashboard/types'

type Props = {
  data: CabangCoverageItem[]
  onSelectCabang: (code: string) => void
}

export default function CabangCoverage({ data, onSelectCabang }: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-700">Coverage per Cabang</h2>
        <span className="text-xs text-slate-400">Klik kartu cabang untuk filter</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.map(cab => (
          <button
            type="button"
            key={cab.code}
            onClick={() => onSelectCabang(cab.code)}
            className="text-left border border-slate-100 rounded-xl p-4 cursor-pointer hover:border-blue-300 hover:shadow-sm transition-all bg-white"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-bold text-slate-800">{cab.code}</span>
              <span className={`text-sm font-bold ${
                cab.pct === 100 ? 'text-emerald-600' :
                cab.pct >= 80 ? 'text-blue-600' :
                cab.pct >= 50 ? 'text-amber-600' : 'text-red-500'
              }`}>
                {cab.pct}%
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 mb-2">
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  cab.pct >= 80 ? 'bg-emerald-500' :
                  cab.pct >= 50 ? 'bg-amber-500' : 'bg-red-400'
                }`}
                style={{ width: `${cab.pct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500">
              {cab.dueTotal > 0 ? `${cab.dueCovered}/${cab.dueTotal} hari` : `${cab.covered}/${cab.total} hari`}
              {cab.dueTotal > 0 && cab.dueTotal < cab.total ? ` (${cab.total} hari)` : ''}
            </p>
            <p className="text-xs text-slate-400 truncate mt-0.5">{cab.name}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
