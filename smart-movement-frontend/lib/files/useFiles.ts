import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { parseDateParts } from '@/lib/dashboard/helpers'
import { downloadStorageFile } from '@/lib/files/download'
import { FileItem, FileFilter } from './types'

const BATCH_SIZE = 1000

export function useFiles() {
  const [files, setFiles] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchFiles = useCallback(async () => {
    setLoading(true)
    setError(null)

    const allRows: FileItem[] = []
    let from = 0

    while (true) {
      const { data, error: fetchError } = await supabase
        .from('uploaded_files')
        .select('id, nama_file, file_tanggal, cabang, storage_path, uploaded_at')
        .order('file_tanggal', { ascending: false })
        .range(from, from + BATCH_SIZE - 1)

      if (fetchError) {
        setError('Gagal memuat daftar file: ' + fetchError.message)
        break
      }

      if (!data || data.length === 0) break
      allRows.push(...data)
      if (data.length < BATCH_SIZE) break
      from += BATCH_SIZE
    }

    setFiles(allRows)
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFiles()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchFiles])

  async function downloadFile(file: FileItem) {
    setDownloading(file.id)
    setError(null)
    const res = await downloadStorageFile(file.storage_path, file.nama_file)
    if (!res.ok) {
      setError('Gagal generate link download: ' + (res.error || 'Unknown error'))
    }
    setDownloading(null)
  }

  async function deleteFile(file: FileItem): Promise<boolean> {
    setDeleting(file.id)
    setError(null)

    const { error: dbError } = await supabase
      .from('uploaded_files')
      .delete()
      .eq('id', file.id)

    if (dbError) {
      setError('Gagal menghapus data file: ' + dbError.message)
      setDeleting(null)
      return false
    }

    const { error: storageError } = await supabase.storage
      .from('excel-files')
      .remove([file.storage_path])

    if (storageError) {
      // Metadata already deleted; warn but still refresh list
      setError('Metadata terhapus, namun gagal hapus file storage: ' + storageError.message)
    }

    await fetchFiles()
    setDeleting(null)
    return true
  }

  function filterFiles(allFiles: FileItem[], filter: FileFilter): FileItem[] {
    const q = filter.search.trim().toLowerCase()
    return allFiles.filter(f => {
      const { year, month } = parseDateParts(f.file_tanggal)
      const matchSearch =
        q === '' ||
        f.nama_file.toLowerCase().includes(q) ||
        f.cabang.toLowerCase().includes(q) ||
        f.file_tanggal.includes(q)

      const matchCabang =
        filter.cabang === 'ALL' || f.cabang === filter.cabang

      const matchYear =
        filter.year === '' || year === Number(filter.year)

      const matchMonth =
        filter.month === '' || month === Number(filter.month)

      return matchSearch && matchCabang && matchYear && matchMonth
    })
  }

  const availableYears = Array.from(
    new Set(files.map(f => parseDateParts(f.file_tanggal).year))
  ).sort((a, b) => b - a)

  return {
    files,
    loading,
    deleting,
    downloading,
    error,
    clearError: () => setError(null),
    refresh: fetchFiles,
    downloadFile,
    deleteFile,
    filterFiles,
    availableYears,
  }
}
