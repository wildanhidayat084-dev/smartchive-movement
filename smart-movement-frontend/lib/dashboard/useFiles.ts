import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { FileData } from './types'

const BATCH_SIZE = 1000

export function useFiles() {
  const [files, setFiles] = useState<FileData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAllFiles = useCallback(async () => {
    setLoading(true)
    setError(null)

    const allRows: FileData[] = []
    let from = 0

    while (true) {
      const { data, error: fetchError } = await supabase
        .from('uploaded_files')
        .select('id, nama_file, file_tanggal, cabang, storage_path, uploaded_at')
        .order('file_tanggal', { ascending: true })
        .range(from, from + BATCH_SIZE - 1)

      if (fetchError) {
        setError(fetchError.message)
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
      fetchAllFiles()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchAllFiles])

  const lastUpdate = files.length > 0
    ? new Date(
        [...files].sort((a, b) =>
          new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime()
        )[0].uploaded_at
      ).toLocaleString('id-ID')
    : '-'

  return { files, loading, error, lastUpdate, refresh: fetchAllFiles }
}
