'use client'

import { useState } from 'react'
import { FileData } from '@/lib/dashboard/types'
import { getDaysInMonth, getDateStr, getTodayStr, MONTHS_FULL, CABANG_LIST } from '@/lib/dashboard/helpers'
import DateDetailModal from './DateDetailModal'

type Props = {
  year: number
  month: number
  selectedCabang: string
  uploadedDateCabang: Set<string>
  files: FileData[]
  isAdmin?: boolean
}

export default function CalendarView({
  year,
  month,
  selectedCabang,
  uploadedDateCabang,
  files,
  isAdmin = false,
}: Props) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  const days = getDaysInMonth(year, month)
  const firstDay = new Date(year, month - 1, 1).getDay()
  const cells: (number | null)[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= days; d++) cells.push(d)

  const today = getTodayStr()
  const allCabang = selectedCabang === 'ALL' ? CABANG_LIST.map(c => c.code) : [selectedCabang]

  function getCellState(day: number) {
    const ds = getDateStr(year, month, day)
    const count = allCabang.filter(c => uploadedDateCabang.has(`${ds}_${c}`)).length
    const isFuture = ds > today

    if (count === allCabang.length) {
      return {
        count,
        style: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200',
      }
    }
    if (count > 0) {
      return {
        count,
        style: 'bg-amber-100 text-amber-800 hover:bg-amber-200',
      }
    }
    if (isFuture) {
      return {
        count,
        style: 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-100',
      }
    }
    return {
      count,
      style: 'bg-red-50 text-red-500 hover:bg-red-100',
    }
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-slate-700">
            Kalender — {MONTHS_FULL[month - 1]} {year}
            {selectedCabang !== 'ALL' ? ` · ${selectedCabang}` : ''}
          </h2>
          <span className="text-xs text-slate-400">Klik tanggal untuk detail per cabang</span>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 text-center text-xs mb-2">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(d => (
            <div key={d} className="font-semibold text-slate-400 py-1">{d}</div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((day, i) => {
            if (!day) return <div key={i} />
            const ds = getDateStr(year, month, day)
            const isToday = today === ds
            const { count, style } = getCellState(day)
            return (
              <button
                type="button"
                key={i}
                onClick={() => setSelectedDate(ds)}
                className={`text-xs py-2 px-1 rounded-lg font-medium transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${style} ${
                  isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                }`}
              >
                <span>{day}</span>
                {selectedCabang === 'ALL' && (
                  <span className="text-[10px] opacity-75 font-normal">
                    {count}/{allCabang.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 mt-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-emerald-100 border border-emerald-200" />
            <span className="text-slate-500">{selectedCabang === 'ALL' ? 'Semua cabang' : 'Lengkap'}</span>
          </div>
          {selectedCabang === 'ALL' && (
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-amber-100 border border-amber-200" />
              <span className="text-slate-500">Sebagian</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-red-50 border border-red-200" />
            <span className="text-slate-500">Belum ada data</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-slate-50 border border-slate-200" />
            <span className="text-slate-500">Belum jatuh tempo</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded border-2 border-blue-500" />
            <span className="text-slate-500">Hari ini</span>
          </div>
        </div>
      </div>

      {selectedDate && (
        <DateDetailModal
          date={selectedDate}
          cabang={selectedCabang}
          files={files}
          isAdmin={isAdmin}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </>
  )
}
