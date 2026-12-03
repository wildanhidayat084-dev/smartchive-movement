import { useMemo } from 'react'
import { FileData, KpiData, CabangCoverageItem, BarDataItem, MissingItem } from './types'
import { CABANG_LIST, MONTHS_SHORT, getDaysInMonth, getDateStr, getTodayStr, parseDateParts } from './helpers'

export function useCoverage(
  files: FileData[],
  selectedYear: number,
  selectedMonth: number | null,
  selectedCabang: string
) {
  const todayStr = getTodayStr()

  // Filter files safely using YYYY-MM-DD parts (no timezone shift)
  const filteredFiles = useMemo(() => files.filter(f => {
    const { year, month } = parseDateParts(f.file_tanggal)
    const matchYear = year === selectedYear
    const matchMonth = selectedMonth === null || month === selectedMonth
    const matchCabang = selectedCabang === 'ALL' || f.cabang === selectedCabang
    return matchYear && matchMonth && matchCabang
  }), [files, selectedYear, selectedMonth, selectedCabang])

  const uploadedDateCabang = useMemo(() =>
    new Set(filteredFiles.map(f => `${f.file_tanggal}_${f.cabang}`)),
    [filteredFiles]
  )

  const uploadedDates = useMemo(() =>
    new Set(filteredFiles.map(f => f.file_tanggal)),
    [filteredFiles]
  )

  // KPI (evaluates missing/percentage against dates due up to todayStr)
  const kpi: KpiData = useMemo(() => {
    const cabangList = selectedCabang === 'ALL'
      ? CABANG_LIST.map(c => c.code)
      : [selectedCabang]
    let total = 0
    let dueTotal = 0
    let covered = 0
    let dueCovered = 0
    let futureSlots = 0
    const missing: MissingItem[] = []

    const months = selectedMonth ? [selectedMonth] : Array.from({ length: 12 }, (_, i) => i + 1)
    for (const m of months) {
      const days = getDaysInMonth(selectedYear, m)
      for (let d = 1; d <= days; d++) {
        const ds = getDateStr(selectedYear, m, d)
        const isDue = ds <= todayStr
        for (const cab of cabangList) {
          total++
          const has = uploadedDateCabang.has(`${ds}_${cab}`)
          if (has) covered++
          if (isDue) {
            dueTotal++
            if (has) dueCovered++
            else missing.push({ date: ds, cabang: cab })
          } else {
            futureSlots++
          }
        }
      }
    }

    const denominator = dueTotal > 0 ? dueTotal : total
    const numerator = dueTotal > 0 ? dueCovered : covered
    const pct = denominator > 0 ? Math.min(100, Math.round((numerator / denominator) * 100)) : 0

    return { total, dueTotal, covered, dueCovered, futureSlots, missing, pct }
  }, [uploadedDateCabang, selectedYear, selectedMonth, selectedCabang, todayStr])

  // Coverage per cabang
  const cabangCoverage: CabangCoverageItem[] = useMemo(() => {
    const months = selectedMonth ? [selectedMonth] : Array.from({ length: 12 }, (_, i) => i + 1)

    let totalDays = 0
    let dueDays = 0
    for (const m of months) {
      const days = getDaysInMonth(selectedYear, m)
      totalDays += days
      for (let d = 1; d <= days; d++) {
        if (getDateStr(selectedYear, m, d) <= todayStr) dueDays++
      }
    }

    return CABANG_LIST.map(cab => {
      const cabFiles = files.filter(f => {
        const { year, month } = parseDateParts(f.file_tanggal)
        return year === selectedYear &&
          (selectedMonth === null || month === selectedMonth) &&
          f.cabang === cab.code
      })
      const cabDates = new Set(cabFiles.map(f => f.file_tanggal))
      const dueCovered = Array.from(cabDates).filter(ds => ds <= todayStr).length
      const denom = dueDays > 0 ? dueDays : totalDays
      const numer = dueDays > 0 ? dueCovered : cabDates.size
      const pct = denom > 0 ? Math.min(100, Math.round((numer / denom) * 100)) : 0

      return {
        ...cab,
        covered: cabDates.size,
        dueCovered,
        dueTotal: dueDays,
        total: totalDays,
        pct,
      }
    })
  }, [files, selectedYear, selectedMonth, todayStr])

  // Bar data
  const barData: BarDataItem[] = useMemo(() => {
    if (selectedMonth) {
      const days = getDaysInMonth(selectedYear, selectedMonth)
      return Array.from({ length: days }, (_, i) => {
        const d = i + 1
        const ds = getDateStr(selectedYear, selectedMonth, d)
        return {
          label: String(d),
          count: filteredFiles.filter(f => f.file_tanggal === ds).length,
          date: ds,
        }
      })
    }
    return Array.from({ length: 12 }, (_, i) => {
      const m = i + 1
      return {
        label: MONTHS_SHORT[i],
        count: filteredFiles.filter(f => parseDateParts(f.file_tanggal).month === m).length,
        date: '',
      }
    })
  }, [filteredFiles, selectedYear, selectedMonth])

  return { filteredFiles, uploadedDateCabang, uploadedDates, kpi, cabangCoverage, barData, todayStr }
}
