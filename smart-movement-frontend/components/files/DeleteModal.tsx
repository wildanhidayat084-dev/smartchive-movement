import { FileItem } from '@/lib/files/types'

type Props = {
  file: FileItem
  onConfirm: () => void
  onCancel: () => void
}

export default function DeleteModal({ file, onConfirm, onCancel }: Props) {
  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-xl">🗑️</span>
        </div>

        <h2 className="text-lg font-bold text-slate-800 text-center mb-1">
          Hapus File?
        </h2>
        <p className="text-sm text-slate-500 text-center mb-4">
          Tindakan ini tidak bisa dibatalkan
        </p>

        <div className="bg-red-50 rounded-lg p-3 mb-6">
          <p className="text-sm font-medium text-red-700">{file.nama_file}</p>
          <p className="text-xs text-red-400 mt-1">
            {file.cabang} · {file.file_tanggal}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors"
          >
            Ya, Hapus
          </button>
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 border border-slate-300 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  )
}