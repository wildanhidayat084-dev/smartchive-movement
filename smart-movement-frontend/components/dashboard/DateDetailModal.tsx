'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Download, Eye, UploadCloud, X } from 'lucide-react'
import { FileData } from '@/lib/dashboard/types'
import { CABANG_LIST, formatDate, getTodayStr } from '@/lib/dashboard/helpers'
import { downloadStorageFile } from '@/lib/files/download'
import FilePreviewModal from '@/components/files/FilePreviewModal'

type Props = {
  date: string
  cabang: string
  files: FileData[]
  isAdmin?: boolean
  onClose: () => void
}

export default function DateDetailModal({ date, cabang, files, isAdmin = false, onClose }: Props) {
  const [previewFile, setPreviewFile] = useState<FileData | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  const todayStr = getTodayStr()
  const isFuture = date > todayStr

  const filesOnDate = files.filter(
    f => f.file_tanggal === date && (cabang === 'ALL' || f.cabang === cabang)
  )

  const allCabang = cabang === 'ALL' ? CABANG_LIST.map(c => c.code) : [cabang]
  const hasCabang = new Set(filesOnDate.map(f => f.cabang))
  const missingCabang = allCabang.filter(c => !hasCabang.has(c))

  async function handleDownload(file: FileData) {
    setDownloadingId(file.id)
    setDownloadError(null)
    const res = await downloadStorageFile(file.storage_path, file.nama_file)
    if (!res.ok) {
      setDownloadError(res.error || 'Gagal mengunduh file')
    }
    setDownloadingId(null)
  }

  return (
    <>
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Detail Tanggal</h2>
              <p className="text-sm text-slate-500">{formatDate(date)}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Status */}
          <div className={`rounded-xl p-3 mb-4 text-sm font-medium ${
            filesOnDate.length === allCabang.length
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : filesOnDate.length > 0
              ? 'bg-amber-50 text-amber-700 border border-amber-200'
              : isFuture
              ? 'bg-slate-50 text-slate-600 border border-slate-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {filesOnDate.length === allCabang.length
              ? 'Semua cabang sudah lengkap'
              : filesOnDate.length > 0
              ? `${filesOnDate.length} dari ${allCabang.length} cabang ada data`
              : isFuture
              ? 'Tanggal belum jatuh tempo'
              : 'Tidak ada data pada tanggal ini'}
          </div>

          {downloadError && (
            <div className="mb-4 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600">
              {downloadError}
            </div>
          )}

          {/* Available files */}
          {filesOnDate.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                File Tersedia ({filesOnDate.length})
              </h3>
              <div className="space-y-2">
                {filesOnDate.map(f => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-2 bg-emerald-50/70 border border-emerald-100 rounded-xl px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{f.nama_file}</p>
                      <p className="text-xs text-slate-500">
                        {f.cabang} · Upload: {new Date(f.uploaded_at).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewFile(f)}
                        className="inline-flex items-center gap-1 text-xs bg-white text-blue-600 border border-blue-200 px-2.5 py-1.5 rounded-lg hover:bg-blue-50 font-medium cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(f)}
                        disabled={downloadingId === f.id}
                        className="inline-flex items-center gap-1 text-xs bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg hover:bg-emerald-700 font-medium disabled:opacity-50 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {downloadingId === f.id ? '...' : 'Unduh'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Missing branches */}
          {missingCabang.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                {isFuture ? 'Cabang Terjadwal' : 'Cabang Belum Ada Data'} ({missingCabang.length})
              </h3>
              <div className="space-y-1.5">
                {missingCabang.map(code => {
                  const info = CABANG_LIST.find(c => c.code === code)
                  return (
                    <div
                      key={code}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 ${
                        isFuture ? 'bg-slate-50 border border-slate-100' : 'bg-red-50/70 border border-red-100'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-700">{code}</p>
                        <p className="text-xs text-slate-400">{info?.name}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {isAdmin ? (
                          <Link
                            href={`/upload?cabang=${code}&date=${date}`}
                            className="inline-flex items-center gap-1 text-xs bg-blue-600 text-white px-2.5 py-1 rounded-lg hover:bg-blue-700 font-medium"
                          >
                            <UploadCloud className="w-3.5 h-3.5" />
                            Upload
                          </Link>
                        ) : (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            isFuture ? 'bg-slate-200 text-slate-600' : 'bg-red-100 text-red-600'
                          }`}>
                            {isFuture ? 'Terjadwal' : 'Missing'}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full py-2.5 rounded-xl bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>

      {previewFile && (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
        />
      )}
    </>
  )
}
