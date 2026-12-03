'use client'

import { useState } from 'react'
import { Download, Eye } from 'lucide-react'
import { FileData } from '@/lib/dashboard/types'
import { downloadStorageFile } from '@/lib/files/download'
import FilePreviewModal from '@/components/files/FilePreviewModal'

type Props = {
  files: FileData[]
  loading: boolean
}

export default function FileList({ files, loading }: Props) {
  const [previewFile, setPreviewFile] = useState<FileData | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const latestFiles = [...files]
    .sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime())
    .slice(0, 15)

  async function handleDownload(file: FileData) {
    setDownloadingId(file.id)
    await downloadStorageFile(file.storage_path, file.nama_file)
    setDownloadingId(null)
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-700">File Terbaru</h2>
          <span className="text-xs text-slate-400">{files.length} file periode</span>
        </div>

        {loading ? (
          <p className="text-slate-400 text-sm py-8 text-center">Memuat...</p>
        ) : latestFiles.length === 0 ? (
          <p className="text-slate-400 text-sm py-8 text-center">Belum ada file pada periode ini</p>
        ) : (
          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {latestFiles.map(file => (
              <div key={file.id} className="flex items-center justify-between gap-2 py-2 border-b border-slate-100 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-700 truncate">{file.nama_file}</p>
                  <p className="text-xs text-slate-400">
                    {file.file_tanggal} · {file.cabang} · Upload: {new Date(file.uploaded_at).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    title="Preview isi Excel"
                    className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(file)}
                    disabled={downloadingId === file.id}
                    title="Download file"
                    className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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
