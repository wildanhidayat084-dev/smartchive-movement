import { useState } from 'react'
import * as XLSX from 'xlsx'

const REQUIRED_COLUMNS = [
  'tanggal', 'acid', 'a-reg', 'a-type',
  'adep', 'ades', 'eobt', 'atd', 'eta',
  'ata', 'taxi', 'status flight', 'rute',
]

const HEADER_KEYWORDS = [
  'tanggal', 'acid', 'adep', 'ades', 'a-reg',
  'rute', 'eobt', 'atd', 'eta', 'ata',
]

export type PreviewData = {
  headers: string[]
  rows: string[][]
  totalRows: number
  missingColumns: string[]
  isValid: boolean
  headerRowIndex: number
  dateInFile: string | null
  dateMatch: boolean | null
}

export function useExcelPreview() {
  const [preview, setPreview] = useState<PreviewData | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState<string | null>(null)

  async function readExcel(file: File, expectedDate?: string): Promise<PreviewData | null> {
    setPreviewLoading(true)
    setPreviewError(null)
    setPreview(null)

    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      if (!sheetName) {
        setPreviewError('File Excel tidak memiliki sheet')
        setPreviewLoading(false)
        return null
      }
      const sheet = workbook.Sheets[sheetName]

      const raw = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: '',
        raw: false,
      }) as string[][]

      if (!raw || raw.length === 0) {
        setPreviewError('File Excel kosong atau tidak bisa dibaca')
        setPreviewLoading(false)
        return null
      }

      // Auto-detect header row
      let headerRowIndex = 0
      for (let i = 0; i < Math.min(raw.length, 20); i++) {
        const rowLower = raw[i].map(cell => String(cell).toLowerCase().trim())
        const matchCount = HEADER_KEYWORDS.filter(kw =>
          rowLower.some(cell => cell.includes(kw))
        ).length
        if (matchCount >= 3) {
          headerRowIndex = i
          break
        }
      }

      const headerIndices: number[] = []
      const headers: string[] = []
      raw[headerRowIndex].forEach((h, idx) => {
        const trimmed = String(h).trim()
        if (trimmed !== '') {
          headerIndices.push(idx)
          headers.push(trimmed)
        }
      })

      const dataRows = raw
        .slice(headerRowIndex + 1)
        .filter(row => row.some(cell => String(cell).trim() !== ''))
        .map(row => headerIndices.map(ci => String(row[ci] ?? '').trim()))

      // Validate required columns
      const headersLower = headers.map(h => h.toLowerCase())
      const missingColumns = REQUIRED_COLUMNS.filter(col =>
        !headersLower.some(h => h === col || h.includes(col) || col.includes(h))
      )

      // Detect date in file
      let dateInFile: string | null = null
      const dateColIndex = headersLower.findIndex(h =>
        h.includes('tanggal') || h === 'date' || h === 'tgl'
      )
      if (dateColIndex !== -1) {
        for (const row of dataRows) {
          const parsed = parseFlexibleDate(row[dateColIndex]?.trim())
          if (parsed) {
            dateInFile = parsed
            break
          }
        }
      }
      if (!dateInFile) {
        for (let i = 0; i < Math.min(raw.length, headerRowIndex); i++) {
          for (const cell of raw[i]) {
            const parsed = parseFlexibleDate(String(cell))
            if (parsed) {
              dateInFile = parsed
              break
            }
          }
          if (dateInFile) break
        }
      }

      const dateMatch = expectedDate && dateInFile
        ? dateInFile === expectedDate
        : null

      const parsedPreview: PreviewData = {
        headers,
        rows: dataRows,
        totalRows: dataRows.length,
        missingColumns,
        isValid: missingColumns.length === 0,
        headerRowIndex,
        dateInFile,
        dateMatch,
      }

      setPreview(parsedPreview)
      setPreviewLoading(false)
      return parsedPreview
    } catch (err) {
      setPreviewError('Gagal membaca file Excel: ' + String(err))
      setPreviewLoading(false)
      return null
    }
  }

  function clearPreview() {
    setPreview(null)
    setPreviewError(null)
  }

  return { preview, previewLoading, previewError, readExcel, clearPreview }
}

const MONTH_MAP: Record<string, string> = {
  januari: '01', jan: '01', january: '01',
  februari: '02', feb: '02', february: '02',
  maret: '03', mar: '03', march: '03',
  april: '04', apr: '04',
  mei: '05', may: '05',
  juni: '06', jun: '06', june: '06',
  juli: '07', jul: '07', july: '07',
  agustus: '08', agu: '08', aug: '08', august: '08',
  september: '09', sep: '09', sept: '09',
  oktober: '10', okt: '10', oct: '10', october: '10',
  november: '11', nov: '11',
  desember: '12', des: '12', dec: '12', december: '12',
}

function parseFlexibleDate(val: string): string | null {
  if (!val) return null
  const s = val.trim()

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s

  const ymd = s.match(/^(\d{4})[\/.](\d{1,2})[\/.](\d{1,2})$/)
  if (ymd) return `${ymd[1]}-${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`

  const dmy = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/)
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`

  const withMonth = s.toLowerCase().match(/(\d{1,2})[\s-]+([a-z]+)[\s-]+(\d{4})/)
  if (withMonth) {
    const month = MONTH_MAP[withMonth[2]]
    if (month) return `${withMonth[3]}-${month}-${withMonth[1].padStart(2, '0')}`
  }

  // Excel serial date number (e.g., 46000)
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const serial = Math.floor(Number(s))
    if (serial > 30000 && serial < 70000) {
      const utcMs = (serial - 25569) * 86400 * 1000
      const d = new Date(utcMs)
      const y = d.getUTCFullYear()
      const m = String(d.getUTCMonth() + 1).padStart(2, '0')
      const day = String(d.getUTCDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    }
  }

  const rangeDate = s.match(/(\d{4}-\d{2}-\d{2})/)
  if (rangeDate) return rangeDate[1]

  return null
}
