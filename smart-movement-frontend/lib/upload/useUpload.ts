import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { UploadStatus } from './types'

const MAX_SIZE = 10 * 1024 * 1024 // 10MB
const VALID_EXT = ['xlsx', 'xls']

export function useUpload() {
  const [status, setStatus] = useState<UploadStatus>('idle')
  const [message, setMessage] = useState('')
  const [progress, setProgress] = useState(0)
  const [showReplace, setShowReplace] = useState(false)
  const [duplicateType, setDuplicateType] = useState<'nama_file' | 'cabang_tanggal' | null>(null)

  function reset() {
    setStatus('idle')
    setMessage('')
    setProgress(0)
    setShowReplace(false)
    setDuplicateType(null)
  }

  function validate(
    file: File | null,
    namaFile: string,
    fileTanggal: string,
    cabang: string
  ): string | null {
    if (!file || !namaFile.trim() || !fileTanggal || !cabang) {
      return 'Semua field wajib diisi termasuk pilihan cabang'
    }
    if (file.size > MAX_SIZE) {
      return 'Ukuran file melebihi batas maksimal 10MB'
    }
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!VALID_EXT.includes(ext || '')) {
      return 'Format file tidak valid. Hanya .xlsx dan .xls yang diterima'
    }
    return null
  }

  async function doUpload(
    file: File,
    namaFile: string,
    fileTanggal: string,
    cabang: string,
    replaceExisting: boolean
  ) {
    const validationError = validate(file, namaFile, fileTanggal, cabang)
    if (validationError) {
      setStatus('error')
      setMessage(validationError)
      return
    }

    setStatus('uploading')
    setProgress(20)
    setShowReplace(false)
    setMessage('')

    try {
      // ── Upload ke Storage ─────────────────────────────
      const ext = file.name.split('.').pop()?.toLowerCase()
      const fileName = `${cabang}_${fileTanggal}_${Date.now()}.${ext}`

      setProgress(40)

      const { error: uploadError } = await supabase.storage
        .from('excel-files')
        .upload(fileName, file, { upsert: false })

      if (uploadError) {
        setStatus('error')
        setMessage('Gagal upload ke storage: ' + uploadError.message)
        return
      }

      setProgress(70)

      // ── Panggil Edge Function ─────────────────────────
      const { data: { session } } = await supabase.auth.getSession()

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/parse-excel`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session?.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nama_file:        namaFile.trim(),
            file_tanggal:     fileTanggal,
            cabang:           cabang,
            storage_path:     fileName,
            uploaded_by:      session?.user?.id ?? null,
            replace_existing: replaceExisting,
            file_size:        file.size,
          }),
        }
      )

      const result = await response.json()
      setProgress(100)

      // ── Handle duplicate ──────────────────────────────
      if (result.duplicate && !replaceExisting) {
        await supabase.storage.from('excel-files').remove([fileName])
        setStatus('duplicate')
        setShowReplace(true)
        setDuplicateType(result.duplicate_type)

        if (result.duplicate_type === 'cabang_tanggal') {
          setMessage(
            `Sudah ada file untuk cabang ${cabang} pada tanggal ${fileTanggal}.\n` +
            `File existing: "${result.existing_file}".\nApakah ingin mengganti?`
          )
        } else {
          setMessage(`File dengan nama "${namaFile}" sudah ada. Apakah ingin mengganti?`)
        }
        return
      }

      // ── Handle error ──────────────────────────────────
      if (!result.success) {
        await supabase.storage.from('excel-files').remove([fileName])
        setStatus('error')
        setMessage('Gagal simpan data: ' + result.error)
        return
      }

      // ── Sukses ────────────────────────────────────────
      setStatus('success')
      setMessage('File berhasil diupload!')

    } catch (err) {
      setStatus('error')
      setMessage('Terjadi kesalahan: ' + String(err))
    }
  }

  return {
    status,
    message,
    progress,
    showReplace,
    duplicateType,
    doUpload,
    reset,
    cancelReplace: () => {
      setShowReplace(false)
      setStatus('idle')
      setMessage('')
    }
  }
}