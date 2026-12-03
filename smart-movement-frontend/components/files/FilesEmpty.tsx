import Link from 'next/link'
import { FolderOpen, UploadCloud } from 'lucide-react'

type Props = {
  hasFilter: boolean
  isAdmin?: boolean
}

export default function FilesEmpty({ hasFilter, isAdmin = false }: Props) {
  return (
    <div className="p-12 text-center">
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400">
        <FolderOpen className="w-8 h-8" />
      </div>
      <p className="text-slate-600 text-sm font-medium">
        {hasFilter
          ? 'Tidak ada file yang sesuai dengan filter'
          : 'Belum ada file yang diupload'}
      </p>
      {!hasFilter && isAdmin && (
        <Link
          href="/upload"
          className="mt-4 inline-flex items-center gap-1.5 text-xs bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 font-medium transition-colors"
        >
          <UploadCloud className="w-3.5 h-3.5" />
          Upload File Sekarang
        </Link>
      )}
    </div>
  )
}
