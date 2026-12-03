import { supabase } from '@/lib/supabase'

export function getDownloadFilename(namaFile: string, storagePath: string): string {
  const pathExt = storagePath.split('.').pop()?.toLowerCase()
  const hasExt = /\.(xlsx|xls)$/i.test(namaFile)
  if (hasExt) return namaFile
  const ext = pathExt === 'xls' ? 'xls' : 'xlsx'
  return `${namaFile}.${ext}`
}

export async function downloadStorageFile(
  storagePath: string,
  namaFile: string
): Promise<{ ok: boolean; error?: string }> {
  const downloadName = getDownloadFilename(namaFile, storagePath)
  const { data, error } = await supabase.storage
    .from('excel-files')
    .createSignedUrl(storagePath, 60, { download: downloadName })

  if (error || !data?.signedUrl) {
    return { ok: false, error: error?.message || 'Gagal membuat tautan unduhan' }
  }

  const link = document.createElement('a')
  link.href = data.signedUrl
  link.download = downloadName
  document.body.appendChild(link)
  link.click()
  link.remove()
  return { ok: true }
}

export async function fetchStorageFileBuffer(
  storagePath: string
): Promise<{ buffer?: ArrayBuffer; error?: string }> {
  const { data, error } = await supabase.storage
    .from('excel-files')
    .createSignedUrl(storagePath, 60)

  if (error || !data?.signedUrl) {
    return { error: error?.message || 'Gagal mengakses file dari storage' }
  }

  const res = await fetch(data.signedUrl)
  if (!res.ok) {
    return { error: `Gagal mengunduh file (HTTP ${res.status})` }
  }

  const buffer = await res.arrayBuffer()
  return { buffer }
}
