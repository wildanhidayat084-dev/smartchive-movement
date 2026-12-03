'use client'

import { useState } from 'react'
import { FileData } from '@/lib/dashboard/types'
import { getDaysInMonth, getDateStr, getTodayStr, MONTHS_FULL, CABANG_LIST } from '@/lib/dashboard/helpers'
import DateDetailModal from './DateDetailModal'

type Props = {
  year: number
  selectedCabang: string
  uploadedDateCabang: Set<string>
  files: FileData[]
  isAdmin?: boolean
  onSelectMonth: (m: number) => void
}

function getDateCellColor(
  ds: string,
  allCabang: string[],
  uploadedDateCabang: Set<string>,
  todayStr: string
) {
  const count = allCabang.filter(c => uploadedDateCabang.has(`${ds}_${c}`)).length
  if (count === allCabang.length) return 'bg-emerald-400 text-white'
  if (count > 0) return 'bg-amber-300 text-amber-900'
  if (ds > todayStr) return 'bg-slate-100 text-slate-400'
  return 'bg-red-200 text-red-700'
}

function MiniCalendar({
  year,
  month,
  allCabang,
  uploadedDateCabang,
  todayStr,
  onPickDate,
}: {
  year: number
  month: number
  allCabang: string[]
  uploadedDateCabang: Set<string>
  todayStr: string
  onPickDate: (ds: string) => void
}) {
  const days = getDaysInMonth(year, month)
  const firstDay = new Date(year, month - 1, 1).getDay()
  const cells: (number | null)[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= days; d++) cells.push(d)

  return (
    <div>
      <div className="grid grid-cols-7 mb-0.5">
        {['M', 'S', 'S', 'R', 'K', 'J', 'S'].map((d, i) => (
          <div key={i} className="text-[8px] text-center font-semibold text-slate-300">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, i) => {
          if (!day) return <div key={i} />
          const ds = getDateStr(year, month, day)
          const color = getDateCellColor(ds, allCabang, uploadedDateCabang, todayStr)
          return (
            <button
              type="button"
              key={i}
              title={ds}
              onClick={e => {
                e.stopPropagation()
                onPickDate(ds)
              }}
              className={`h-2.5 rounded-xs hover:opacity-80 transition-opacity cursor-pointer ${color}`}
            />
          )
        })}
      </div>
    </div>
  )
}

function Heatmap({
  year,
  allCabang,
  uploadedDateCabang,
  todayStr,
  onPickDate,
}: {
  year: number
  allCabang: string[]
  uploadedDateCabang: Set<string>
  todayStr: string
  onPickDate: (ds: string) => void
}) {
  const weeks: { date: string; color: string; count: number }[][] = []
  const startDay = new Date(year, 0, 1).getDay()
  let week: { date: string; color: string; count: number }[] = []

  for (let i = 0; i < startDay; i++) {
    week.push({ date: '', color: 'bg-transparent cursor-default', count: 0 })
  }

  for (let m = 1; m <= 12; m++) {
    const days = getDaysInMonth(year, m)
    for (let d = 1; d <= days; d++) {
      const ds = getDateStr(year, m, d)
      const count = allCabang.filter(c => uploadedDateCabang.has(`${ds}_${c}`)).length
      const color = getDateCellColor(ds, allCabang, uploadedDateCabang, todayStr)
      week.push({ date: ds, color, count })
      if (week.length === 7) {
        weeks.push(week)
        week = []
      }
    }
  }
  if (week.length > 0) weeks.push(week)

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-max pb-1">
        {weeks.map((w, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {w.map((cell, di) => (
              <button
                type="button"
                key={di}
                title={cell.date ? `${cell.date} (${cell.count}/${allCabang.length} cabang)` : undefined}
                disabled={!cell.date}
                onClick={() => cell.date && onPickDate(cell.date)}
                className={`w-3.5 h-3.5 rounded-xs transition-opacity ${
                  cell.date ? 'hover:opacity-75 cursor-pointer' : ''
                } ${cell.color}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-xs bg-emerald-400" />
          <span>Lengkap ({allCabang.length}/{allCabang.length})</span>
        </div>
        {allCabang.length > 1 && (
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-xs bg-amber-300" />
            <span>Sebagian</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-xs bg-red-200" />
          <span>Kosong</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-xs bg-slate-100" />
          <span>Belum jatuh tempo</span>
        </div>
      </div>
    </div>
  )
}

export default function YearView({
  year,
  selectedCabang,
  uploadedDateCabang,
  files,
  isAdmin = false,
  onSelectMonth,
}: Props) {
  const [view, setView] = useState<'calendar' | 'heatmap'>('calendar')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const todayStr = getTodayStr()
  const allCabang = selectedCabang === 'ALL' ? CABANG_LIST.map(c => c.code) : [selectedCabang]

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-semibold text-slate-700">
            Tampilan Tahunan — {year}
            {selectedCabang !== 'ALL' ? ` · ${selectedCabang}` : ''}
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                view === 'calendar'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              12 Kalender
            </button>
            <button
              type="button"
              onClick={() => setView('heatmap')}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                view === 'heatmap'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              Heatmap
            </button>
          </div>
        </div>

        {view === 'calendar' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }, (_, i) => {
              const m = i + 1
              const days = getDaysInMonth(year, m)
              let dueSlots = 0
              let dueCovered = 0
              let totalCovered = 0

              for (let d = 1; d <= days; d++) {
                const ds = getDateStr(year, m, d)
                const isDue = ds <= todayStr
                for (const cab of allCabang) {
                  const has = uploadedDateCabang.has(`${ds}_${cab}`)
                  if (has) totalCovered++
                  if (isDue) {
                    dueSlots++
                    if (has) dueCovered++
                  }
                }
              }

              const pct = dueSlots > 0
                ? Math.round((dueCovered / dueSlots) * 100)
                : Math.round((totalCovered / (days * allCabang.length)) * 100)

              return (
                <div
                  key={m}
                  onClick={() => onSelectMonth(m)}
                  className="border border-slate-100 rounded-xl p-3 cursor-pointer hover:border-blue-300 hover:shadow-sm transition-all"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-slate-700">{MONTHS_FULL[i]}</span>
                    <span className={`text-xs font-bold ${
                      dueSlots === 0 && totalCovered === 0
                        ? 'text-slate-400'
                        : pct === 100
                        ? 'text-emerald-600'
                        : pct >= 80
                        ? 'text-blue-600'
                        : 'text-red-500'
                    }`}>
                      {dueSlots === 0 && totalCovered === 0 ? '—' : `${pct}%`}
                    </span>
                  </div>
                  <MiniCalendar
                    year={year}
                    month={m}
                    allCabang={allCabang}
                    uploadedDateCabang={uploadedDateCabang}
                    todayStr={todayStr}
                    onPickDate={setSelectedDate}
                  />
                </div>
              )
            })}
          </div>
        ) : (
          <Heatmap
            year={year}
            allCabang={allCabang}
            uploadedDateCabang={uploadedDateCabang}
            todayStr={todayStr}
            onPickDate={setSelectedDate}
          />
        )}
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
