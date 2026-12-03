'use client'

import { useState } from 'react'
import Link from 'next/link'
import { RefreshCw, UploadCloud } from 'lucide-react'
import { useFiles } from '@/lib/files/useFiles'
import { useProfile } from '@/lib/useProfile'
import { FileFilter, FileItem } from '@/lib/files/types'
import AppShell from '@/components/layout/AppShell'
import FilesFilter from '@/components/files/FilesFilter'
import FilesTable from '@/components/files/FilesTable'
import DeleteModal from '@/components/files/DeleteModal'
import FilePreviewModal from '@/components/files/FilePreviewModal'

export default function FilesPage() {
  const [filter, setFilter] = useState<FileFilter>({
    search: '', cabang: 'ALL', year: '', month: '',
  })
  const [confirmDelete, setConfirmDelete] = useState<FileItem | null>(null)
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null)

  const { profile, isAdmin, loading: profileLoading, logout } = useProfile()
  const {
    files,
    loading,
    deleting,
    downloading,
    error,
    clearError,
    refresh,
    downloadFile,
    deleteFile,
    filterFiles,
    availableYears,
  } = useFiles()

  const filteredFiles = filterFiles(files, filter)
  const hasFilter =
    filter.search !== '' ||
    filter.cabang !== 'ALL' ||
    filter.year !== '' ||
    filter.month !== ''

  async function handleDelete(file: FileItem) {
    const ok = await deleteFile(file)
    if (ok) setConfirmDelete(null)
  }

  if (profileLoading) return null

  return (
    <AppShell
      title="DAFTAR FILE"
      subtitle={`${filteredFiles.length} dari ${files.length} file tersimpan`}
      isAdmin={isAdmin}
      fullName={profile?.full_name ?? ''}
      role={profile?.role ?? ''}
      currentPath="/files"
      onLogout={logout}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {isAdmin && (
            <Link
              href="/upload"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              Upload File
            </Link>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              className="font-semibold underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        <FilesFilter filter={filter} availableYears={availableYears} onChange={setFilter} />

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-400 text-sm">
            Memuat data file...
          </div>
        ) : (
          <FilesTable
            files={filteredFiles}
            allFiles={files}
            deleting={deleting}
            downloading={downloading}
            hasFilter={hasFilter}
            isAdmin={isAdmin}
            onPreview={setPreviewFile}
            onDownload={downloadFile}
            onDelete={setConfirmDelete}
          />
        )}
      </div>

      {confirmDelete && (
        <DeleteModal
          file={confirmDelete}
          onConfirm={() => handleDelete(confirmDelete)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {previewFile && (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
        />
      )}
    </AppShell>
  )
}
