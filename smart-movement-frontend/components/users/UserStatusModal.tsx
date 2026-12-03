'use client'

import { UserProfile } from '@/lib/users/types'

type Props = {
  user: UserProfile
  action: 'activate' | 'deactivate'
  onConfirm: () => void
  onCancel: () => void
}

export default function UserStatusModal({ user, action, onConfirm, onCancel }: Props) {
  const isDeactivate = action === 'deactivate'

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-md p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
          isDeactivate ? 'bg-red-100' : 'bg-green-100'
        }`}>
          <span className="text-xl">{isDeactivate ? '🔒' : '🔓'}</span>
        </div>

        <h2 className="text-lg font-bold text-slate-800 text-center mb-1">
          {isDeactivate ? 'Nonaktifkan User?' : 'Aktifkan User?'}
        </h2>

        <p className="text-sm text-slate-500 text-center mb-4">
          {isDeactivate
            ? 'User tidak akan bisa login setelah dinonaktifkan'
            : 'User akan bisa login kembali setelah diaktifkan'}
        </p>

        <div className={`rounded-lg p-3 mb-6 ${
          isDeactivate ? 'bg-red-50' : 'bg-green-50'
        }`}>
          <p className={`text-sm font-medium ${
            isDeactivate ? 'text-red-700' : 'text-green-700'
          }`}>
            {user.full_name}
          </p>
          <p className={`text-xs mt-1 ${
            isDeactivate ? 'text-red-400' : 'text-green-400'
          }`}>
            Role: {user.role}
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className={`flex-1 py-2.5 text-white text-sm font-medium rounded-lg transition-colors ${
              isDeactivate
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {isDeactivate ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan'}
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