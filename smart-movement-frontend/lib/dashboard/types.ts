export type FileData = {
  id: string
  nama_file: string
  file_tanggal: string
  cabang: string
  storage_path: string
  uploaded_at: string
}

export type CabangInfo = {
  code: string
  name: string
}

export type MissingItem = {
  date: string
  cabang: string
}

export type CabangCoverageItem = {
  code: string
  name: string
  covered: number
  dueCovered: number
  dueTotal: number
  total: number
  pct: number
}

export type KpiData = {
  pct: number
  covered: number
  dueCovered: number
  dueTotal: number
  total: number
  futureSlots: number
  missing: MissingItem[]
}

export type BarDataItem = {
  label: string
  count: number
  date: string
}
