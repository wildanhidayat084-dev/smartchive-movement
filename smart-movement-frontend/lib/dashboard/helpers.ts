export const CABANG_LIST: { code: string; name: string }[] = [
  { code: 'WARR', name: 'Juanda (Surabaya)' },
  { code: 'WARD', name: 'Dhoho (Kediri)' },
  { code: 'WADY', name: 'Banyuwangi' },
  { code: 'WARA', name: 'Abdul Rachman Saleh (Malang)' },
  { code: 'WART', name: 'Trunojoyo (Sumenep)' },
  { code: 'WARY', name: 'Harun Thohir (Bawean)' },
]

export const MONTHS_FULL = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
]

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export function getDateStr(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/** Parse YYYY-MM-DD without UTC timezone shift */
export function parseDateParts(dateStr: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number)
  return {
    year: y || 1970,
    month: m || 1,
    day: d || 1,
  }
}

/** Local today string YYYY-MM-DD */
export function getTodayStr(): string {
  const now = new Date()
  return getDateStr(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function formatDate(dateStr: string): string {
  const { year, month, day } = parseDateParts(dateStr)
  const d = new Date(year, month - 1, day)
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function getCabangName(code: string): string {
  return CABANG_LIST.find(c => c.code === code)?.name ?? code
}
