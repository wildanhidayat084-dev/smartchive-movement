export type UploadStatus = 'idle' | 'uploading' | 'success' | 'error' | 'duplicate'

export type UploadState = {
  status: UploadStatus
  message: string
  progress: number
  showReplace: boolean
  duplicateType: 'nama_file' | 'cabang_tanggal' | null
}