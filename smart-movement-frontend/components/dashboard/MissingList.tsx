import Link from 'next/link'
import { CheckCircle2, UploadCloud } from 'lucide-react'
import { MissingItem } from '@/lib/dashboard/types'

type Props = {
  missing: MissingItem[]
  selectedCabang: string
  isAdmin?: boolean
}

export default function MissingList({ missing, selectedCabang, isAdmin = false }: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-700">Tanggal Belum Ada Data</h2>
        {missing.length > 0 && (
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-600">
            {missing.length} slot
          </span>
        )}
      </div>

      {missing.length === 0 ? (
        <div className="py-8 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
          <p className="text-emerald-600 text-sm font-medium">Semua data jatuh tempo sudah lengkap!</p>
        </div>
      ) : (
        <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
          {missing.slice(0, 100).map((m, i) => (
            <div key={`${m.date}-${m.cabang}-${i}`} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-b-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-700">{m.date}</span>
                {selectedCabang === 'ALL' && (
                  <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                    {m.cabang}
                  </span>
                )}
              </div>
              {isAdmin ? (
                <Link
                  href={`/upload?cabang=${m.cabang}&date=${m.date}`}
                  className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 px-2.5 py-1 rounded-lg font-medium transition-colors"
                >
                  <UploadCloud className="w-3 h-3" />
                  Upload
                </Link>
              ) : (
                <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                  Missing
                </span>
              )}
            </div>
          ))}
          {missing.length > 100 && (
            <p className="text-xs text-slate-400 text-center pt-2">
              +{missing.length - 100} lainnya (export Excel untuk melihat semua)
            </p>
          )}
        </div>
      )}
    </div>
  )
}
