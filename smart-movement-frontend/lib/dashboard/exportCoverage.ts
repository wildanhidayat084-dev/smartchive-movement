import * as XLSX from 'xlsx'
import { CabangCoverageItem, FileData, KpiData } from './types'
import { getCabangName, MONTHS_FULL } from './helpers'

export function exportCoverageToExcel({
  year,
  month,
  cabang,
  kpi,
  cabangCoverage,
  files,
}: {
  year: number
  month: number | null
  cabang: string
  kpi: KpiData
  cabangCoverage: CabangCoverageItem[]
  files: FileData[]
}) {
  const wb = XLSX.utils.book_new()

  // Sheet 1: Ringkasan
  const summaryRows = [
    ['SMARTCHIVE — LAPORAN COVERAGE DATA MOVEMENT'],
    ['Periode', month ? `${MONTHS_FULL[month - 1]} ${year}` : `Tahun ${year}`],
    ['Filter Cabang', cabang === 'ALL' ? 'Semua Cabang' : `${cabang} (${getCabangName(cabang)})`],
    ['Coverage s.d. Hari Ini', `${kpi.pct}% (${kpi.dueCovered}/${kpi.dueTotal} slot)`],
    ['Total File Terisi (Periode)', kpi.covered],
    ['Slot Missing s.d. Hari Ini', kpi.missing.length],
    [],
    ['Kode Cabang', 'Nama Bandara', 'Terisi (s.d. Hari Ini)', 'Target (s.d. Hari Ini)', 'Total Hari Periode', 'Coverage (%)', 'Missing'],
    ...cabangCoverage
      .filter(c => cabang === 'ALL' || c.code === cabang)
      .map(c => [
        c.code,
        c.name,
        c.dueCovered,
        c.dueTotal,
        c.total,
        `${c.pct}%`,
        Math.max(0, c.dueTotal - c.dueCovered),
      ]),
  ]
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows)
  wsSummary['!cols'] = [{ wch: 24 }, { wch: 30 }, { wch: 18 }, { wch: 20 }, { wch: 18 }, { wch: 14 }, { wch: 12 }]
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan')

  // Sheet 2: Data Missing
  const missingRows = [
    ['Tanggal', 'Kode Cabang', 'Nama Bandara', 'Status'],
    ...kpi.missing.map(m => [m.date, m.cabang, getCabangName(m.cabang), 'Missing']),
  ]
  const wsMissing = XLSX.utils.aoa_to_sheet(missingRows)
  wsMissing['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 32 }, { wch: 12 }]
  XLSX.utils.book_append_sheet(wb, wsMissing, 'Data Missing')

  // Sheet 3: Daftar File
  const fileRows = [
    ['Nama File', 'Cabang', 'Tanggal Data', 'Waktu Upload'],
    ...files.map(f => [
      f.nama_file,
      f.cabang,
      f.file_tanggal,
      new Date(f.uploaded_at).toLocaleString('id-ID'),
    ]),
  ]
  const wsFiles = XLSX.utils.aoa_to_sheet(fileRows)
  wsFiles['!cols'] = [{ wch: 30 }, { wch: 10 }, { wch: 14 }, { wch: 22 }]
  XLSX.utils.book_append_sheet(wb, wsFiles, 'Daftar File')

  const periodSlug = month ? `${year}_${String(month).padStart(2, '0')}` : `${year}`
  const cabangSlug = cabang === 'ALL' ? 'ALL' : cabang
  XLSX.writeFile(wb, `SmartChive_Coverage_${periodSlug}_${cabangSlug}.xlsx`)
}
