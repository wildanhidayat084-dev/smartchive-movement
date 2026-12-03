export type FileItem = {
  id: string
  nama_file: string
  file_tanggal: string
  cabang: string
  storage_path: string
  uploaded_at: string
}

export type FileFilter = {
  search: string
  cabang: string
  year: string
  month: string
}