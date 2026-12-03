'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AlertTriangle, CheckCircle2, UploadCloud } from 'lucide-react'
import { useUpload } from '@/lib/upload/useUpload'
import { useExcelPreview } from '@/lib/upload/useExcelPreview'
import { useProfile } from '@/lib/useProfile'
import AppShell from '@/components/layout/AppShell'
import ExcelPreview from '@/components/upload/ExcelPreview'
import { CABANG_LIST } from '@/lib/dashboard/helpers'

const NAVY = '#0A1628'
const SKY = '#1E90FF'
const TEXT_MUTED = '#94A3B8'
const BORDER = '#E2E8F0'

function buildSuggestedName(cabang: string, dateStr: string): string {
  if (!cabang || !dateStr) return ''
  return `MVT_${cabang}_${dateStr.replace(/-/g, '')}`
}

function UploadContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialCabang = searchParams.get('cabang') || ''
  const initialDate = searchParams.get('date') || ''

  const [cabang, setCabang] = useState(() =>
    CABANG_LIST.some(c => c.code === initialCabang) ? initialCabang : ''
  )
  const [fileTanggal, setFileTanggal] = useState(() =>
    /^\d{4}-\d{2}-\d{2}$/.test(initialDate) ? initialDate : ''
  )
  const [namaFile, setNamaFile] = useState(() =>
    buildSuggestedName(
      CABANG_LIST.some(c => c.code === initialCabang) ? initialCabang : '',
      /^\d{4}-\d{2}-\d{2}$/.test(initialDate) ? initialDate : ''
    )
  )
  const [manualName, setManualName] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const { profile, isAdmin, loading: profileLoading, logout } = useProfile()
  const { status, message, progress, showReplace, doUpload, reset, cancelReplace } = useUpload()
  const isUploading = status === 'uploading'
  const { preview, previewLoading, previewError, readExcel, clearPreview } = useExcelPreview()

  useEffect(() => {
    if (!profileLoading && !isAdmin) {
      router.replace('/dashboard')
    }
  }, [profileLoading, isAdmin, router])

  function syncSuggestedName(nextCabang: string, nextDate: string) {
    if (!manualName) {
      setNamaFile(buildSuggestedName(nextCabang, nextDate))
    }
  }

  function handleReset() {
    setNamaFile('')
    setFileTanggal('')
    setCabang('')
    setManualName(false)
    setFile(null)
    setFormError(null)
    clearPreview()
    reset()
  }

  function handleCabangChange(val: string) {
    setCabang(val)
    syncSuggestedName(val, fileTanggal)
    setFormError(null)
  }

  function handleTanggalChange(val: string) {
    setFileTanggal(val)
    syncSuggestedName(cabang, val)
    setFormError(null)
  }

  async function handleFileChange(selectedFile: File | null) {
    setFile(selectedFile)
    setFormError(null)
    clearPreview()
    if (selectedFile) {
      const parsed = await readExcel(selectedFile, fileTanggal || undefined)
      if (parsed?.dateInFile && !fileTanggal) {
        setFileTanggal(parsed.dateInFile)
        syncSuggestedName(cabang, parsed.dateInFile)
      }
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragOver(false)
    if (isUploading) return
    const dropped = e.dataTransfer.files?.[0] || null
    if (dropped) handleFileChange(dropped)
  }

  async function handleConfirmUpload() {
    if (!file) return
    if (!namaFile.trim() || !fileTanggal || !cabang) {
      setFormError('Lengkapi semua field: Cabang, Tanggal File, dan Nama File.')
      return
    }
    setFormError(null)
    await doUpload(file, namaFile, fileTanggal, cabang, false)
  }

  async function handleReplace() {
    if (!file) return
    await doUpload(file, namaFile, fileTanggal, cabang, true)
  }

  if (profileLoading || !isAdmin) return null

  const formComplete = !!file && !!namaFile.trim() && !!fileTanggal && !!cabang

  return (
    <AppShell
      title="UPLOAD FILE"
      subtitle="Upload file Excel data movement harian per cabang"
      isAdmin={isAdmin}
      fullName={profile?.full_name ?? ''}
      role={profile?.role ?? ''}
      currentPath="/upload"
      onLogout={logout}
    >
      <div className="max-w-4xl space-y-5">
        {/* Form Input */}
        {status !== 'success' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-5" style={{ color: NAVY }}>
              Informasi File
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              {/* Pilih Cabang */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: NAVY }}>
                  Cabang <span className="text-red-500">*</span>
                </label>
                <select
                  value={cabang}
                  onChange={e => handleCabangChange(e.target.value)}
                  disabled={isUploading}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all bg-white focus:ring-2 focus:ring-blue-500"
                  style={{ border: `1.5px solid ${BORDER}`, color: NAVY }}
                >
                  <option value="">-- Pilih Cabang --</option>
                  {CABANG_LIST.map(c => (
                    <option key={c.code} value={c.code}>{c.code} – {c.name}</option>
                  ))}
                </select>
              </div>

              {/* Tanggal */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: NAVY }}>
                  Tanggal File <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={fileTanggal}
                  onChange={e => handleTanggalChange(e.target.value)}
                  disabled={isUploading}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500"
                  style={{ border: `1.5px solid ${BORDER}`, color: NAVY }}
                />
                <p className="text-xs" style={{ color: TEXT_MUTED }}>
                  Terisi otomatis jika tanggal terdeteksi di Excel
                </p>
              </div>

              {/* Nama File */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: NAVY }}>
                  Nama File <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder={cabang && fileTanggal
                    ? `MVT_${cabang}_${fileTanggal.replace(/-/g, '')}`
                    : 'contoh: MVT_WARR_20260401'}
                  value={namaFile}
                  onChange={e => {
                    setNamaFile(e.target.value)
                    setManualName(e.target.value.trim() !== '')
                    setFormError(null)
                  }}
                  disabled={isUploading}
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500"
                  style={{ border: `1.5px solid ${BORDER}`, color: NAVY }}
                />
                <p className="text-xs" style={{ color: TEXT_MUTED }}>
                  Otomatis disarankan dari cabang &amp; tanggal
                </p>
              </div>
            </div>

            {/* File Dropzone */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: NAVY }}>
                File Excel <span className="text-red-500">*</span>
                <span className="ml-2 font-normal normal-case" style={{ color: TEXT_MUTED }}>
                  (maks. 10MB)
                </span>
              </label>

              <div
                onDragOver={e => { e.preventDefault(); if (!isUploading) setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className="relative border-2 border-dashed rounded-xl p-6 text-center transition-all"
                style={{
                  borderColor: file ? '#10B981' : dragOver ? SKY : BORDER,
                  background: file
                    ? 'rgba(16,185,129,0.04)'
                    : dragOver
                    ? 'rgba(30,144,255,0.05)'
                    : 'transparent',
                }}
              >
                {file ? (
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mx-auto mb-2 text-emerald-600">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-semibold text-emerald-700">{file.name}</p>
                    <p className="text-xs text-emerald-600 mt-0.5">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                    <button
                      type="button"
                      onClick={e => { e.stopPropagation(); handleFileChange(null) }}
                      className="text-xs text-red-500 hover:text-red-700 mt-2 relative z-10 cursor-pointer"
                      disabled={isUploading}
                    >
                      Ganti file
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-2 text-slate-400">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-sm font-medium" style={{ color: NAVY }}>
                      Drag &amp; drop atau klik untuk pilih file
                    </p>
                    <p className="text-xs mt-1" style={{ color: TEXT_MUTED }}>
                      Format: .xlsx, .xls
                    </p>
                    <input
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={e => handleFileChange(e.target.files?.[0] || null)}
                      disabled={isUploading}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </>
                )}
              </div>
            </div>

            {formError && (
              <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {formError}
              </div>
            )}

            {file && !formComplete && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <p className="text-xs text-amber-700">
                  Lengkapi semua field (Cabang, Tanggal File, Nama File) untuk bisa upload.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Preview Loading */}
        {previewLoading && (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3"
              style={{ background: 'rgba(30,144,255,0.1)' }}
            >
              <svg className="w-5 h-5 animate-spin" style={{ color: SKY }} fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
            <p className="text-sm font-medium" style={{ color: NAVY }}>Membaca file Excel...</p>
            <p className="text-xs mt-1" style={{ color: TEXT_MUTED }}>Mohon tunggu sebentar</p>
          </div>
        )}

        {/* Preview Error */}
        {previewError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-600">{previewError}</p>
          </div>
        )}

        {/* Excel Preview */}
        {preview && file && !isUploading && status !== 'success' && !showReplace && (
          <ExcelPreview
            preview={preview}
            fileName={file.name}
            expectedDate={fileTanggal}
            formComplete={formComplete}
            onConfirm={handleConfirmUpload}
            onCancel={() => { clearPreview(); setFile(null) }}
            uploading={isUploading}
          />
        )}

        {/* Progress Bar */}
        {isUploading && (
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex justify-between text-xs mb-2" style={{ color: TEXT_MUTED }}>
              <span>Mengupload ke server...</span>
              <span className="font-semibold" style={{ color: SKY }}>{progress}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%`, background: `linear-gradient(to right, ${SKY}, #0055CC)` }}
              />
            </div>
          </div>
        )}

        {/* Success */}
        {status === 'success' && (
          <div className="bg-white rounded-xl border border-emerald-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-700">File Berhasil Diupload!</p>
                <p className="text-xs text-emerald-600 mt-0.5">{message}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-all cursor-pointer"
                style={{ background: `linear-gradient(135deg, ${SKY}, #0055CC)` }}
              >
                Upload File Lain
              </button>
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Lihat Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Error */}
        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-600">{message}</p>
            <button
              type="button"
              onClick={() => reset()}
              className="text-xs text-red-600 hover:text-red-800 mt-2 underline cursor-pointer"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* Duplicate Warning */}
        {showReplace && (
          <div className="bg-white rounded-xl border border-amber-200 p-5">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 text-amber-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-amber-700">File Sudah Ada</p>
                <p className="text-xs text-amber-600 mt-0.5 whitespace-pre-line">{message}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleReplace}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white bg-amber-500 hover:bg-amber-600 transition-colors cursor-pointer"
              >
                Ya, Ganti Data Lama
              </button>
              <button
                type="button"
                onClick={cancelReplace}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Guide */}
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: NAVY }}>
            Panduan Upload
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {[
              'Pilih cabang yang sesuai dengan isi file',
              'Tanggal file = tanggal data movement di dalam file',
              'Nama file harus unik per cabang per tanggal',
              'Format file: .xlsx atau .xls (maks. 10MB)',
              'Kolom wajib: TANGGAL, ACID, A-REG, A-TYPE, ADEP, ADES, EOBT, ATD, ETA, ATA, TAXI, STATUS FLIGHT, RUTE',
              'Preview akan muncul otomatis setelah file dipilih',
            ].map((tip, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: SKY }} />
                <p className="text-xs" style={{ color: TEXT_MUTED }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export default function UploadPage() {
  return (
    <Suspense fallback={null}>
      <UploadContent />
    </Suspense>
  )
}
