'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Download, Eye, Trash2 } from 'lucide-react'
import { FileItem } from '@/lib/files/types'
import FilesEmpty from './FilesEmpty'

type SortField = 'nama_file' | 'cabang' | 'file_tanggal' | 'uploaded_at'
type SortDir = 'asc' | 'desc'

type Props = {
  files: FileItem[]
  allFiles: FileItem[]
  deleting: string | null
  downloading: string | null
  hasFilter: boolean
  isAdmin: boolean
  onPreview: (file: FileItem) => void
  onDownload: (file: FileItem) => void
  onDelete: (file: FileItem) => void
}

const PAGE_SIZE = 25

function SortIcon({
  field,
  activeField,
  dir,
}: {
  field: SortField
  activeField: SortField
  dir: SortDir
}) {
  if (field !== activeField) return <ArrowUpDown className="w-3 h-3 opacity-40" />
  return dir === 'asc'
    ? <ArrowUp className="w-3 h-3 text-blue-600" />
    : <ArrowDown className="w-3 h-3 text-blue-600" />
}

export default function FilesTable({
  files,
  allFiles,
  deleting,
  downloading,
  hasFilter,
  isAdmin,
  onPreview,
  onDownload,
  onDelete,
}: Props) {
  const [sortField, setSortField] = useState<SortField>('file_tanggal')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [page, setPage] = useState(1)

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'nama_file' || field === 'cabang' ? 'asc' : 'desc')
    }
    setPage(1)
  }

  const sortedFiles = useMemo(() => {
    const copy = [...files]
    copy.sort((a, b) => {
      const cmp = String(a[sortField]).localeCompare(String(b[sortField]))
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [files, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(sortedFiles.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageFiles = sortedFiles.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  if (files.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200">
        <FilesEmpty hasFilter={hasFilter} isAdmin={isAdmin} />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('nama_file')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-800 cursor-pointer"
                >
                  Nama File
                  <SortIcon field="nama_file" activeField={sortField} dir={sortDir} />
                </button>
              </th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('cabang')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-800 cursor-pointer"
                >
                  Cabang
                  <SortIcon field="cabang" activeField={sortField} dir={sortDir} />
                </button>
              </th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('file_tanggal')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-800 cursor-pointer"
                >
                  Tanggal File
                  <SortIcon field="file_tanggal" activeField={sortField} dir={sortDir} />
                </button>
              </th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleSort('uploaded_at')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-800 cursor-pointer"
                >
                  Diupload
                  <SortIcon field="uploaded_at" activeField={sortField} dir={sortDir} />
                </button>
              </th>
              <th className="text-right text-xs font-semibold text-slate-500 px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageFiles.map(file => (
              <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-slate-800">{file.nama_file}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-semibold">
                    {file.cabang}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-slate-600 font-mono text-xs">{file.file_tanggal}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-xs text-slate-400">
                    {new Date(file.uploaded_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onPreview(file)}
                      className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-2.5 py-1.5 rounded-lg hover:bg-blue-100 transition-colors font-medium cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownload(file)}
                      disabled={downloading === file.id}
                      className="inline-flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1.5 rounded-lg hover:bg-emerald-100 transition-colors font-medium disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {downloading === file.id ? '...' : 'Download'}
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDelete(file)}
                        disabled={deleting === file.id}
                        className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-100 transition-colors font-medium disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {deleting === file.id ? '...' : 'Hapus'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Menampilkan {pageFiles.length} dari {files.length} file
          {files.length !== allFiles.length ? ` (total ${allFiles.length})` : ''}
        </p>

        {totalPages > 1 && (
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            >
              Sebelumnya
            </button>
            <span className="font-medium text-slate-700">
              Hal {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            >
              Berikutnya
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
