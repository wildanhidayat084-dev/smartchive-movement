'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { BarDataItem } from '@/lib/dashboard/types'
import { CABANG_LIST, MONTHS_FULL } from '@/lib/dashboard/helpers'

type Props = {
  data: BarDataItem[]
  selectedMonth: number | null
  selectedYear: number
  selectedCabang: string
}

export default function BarChartView({ data, selectedMonth, selectedYear, selectedCabang }: Props) {
  const maxPerDay = selectedCabang === 'ALL' ? CABANG_LIST.length : 1

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-base font-semibold text-slate-700">
          {selectedMonth
            ? `Data per Hari — ${MONTHS_FULL[selectedMonth - 1]} ${selectedYear}`
            : `Data per Bulan — ${selectedYear}`}
          {selectedCabang !== 'ALL' ? ` · ${selectedCabang}` : ''}
        </h2>
        <span className="text-xs text-slate-400">
          {selectedMonth ? `Target harian: ${maxPerDay} file` : 'Total file per bulan'}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
          <YAxis tick={{ fontSize: 11, fill: '#64748B' }} allowDecimals={false} />
          <Tooltip
            formatter={val => [`${val} file`, 'Terupload']}
            labelFormatter={l => (selectedMonth ? `Tanggal ${l}` : `Bulan ${l}`)}
            contentStyle={{ borderRadius: 10, borderColor: '#E2E8F0', fontSize: 12 }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => {
              let fill = '#FCA5A5'
              if (selectedMonth) {
                if (entry.count >= maxPerDay) fill = '#10B981'
                else if (entry.count > 0) fill = '#F59E0B'
              } else {
                fill = entry.count > 0 ? '#1E90FF' : '#E2E8F0'
              }
              return <Cell key={i} fill={fill} />
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
