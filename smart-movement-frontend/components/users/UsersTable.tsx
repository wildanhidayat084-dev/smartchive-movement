'use client'

import { UserProfile } from '@/lib/users/types'

type Props = {
  users: UserProfile[]
  totalCount: number
  loading: boolean
  updating: string | null
  currentUserId: string | null
  onToggleStatus: (user: UserProfile) => void
  onChangeRole: (userId: string, role: 'admin' | 'user') => void
}

export default function UsersTable({
  users,
  totalCount,
  loading,
  updating,
  currentUserId,
  onToggleStatus,
  onChangeRole,
}: Props) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
        Memuat data user...
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
        <p className="text-slate-400 text-sm">
          {totalCount === 0 ? 'Belum ada user terdaftar' : 'Tidak ada user yang cocok dengan filter'}
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Nama</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Role</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Status</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Bergabung</th>
              <th className="text-right text-xs font-semibold text-slate-500 px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map(user => {
              const isCurrentUser = user.id === currentUserId
              const isUpdating = updating === user.id
              const displayName = user.full_name?.trim() || 'Pengguna'

              return (
                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                        <span className="text-blue-700 text-sm font-semibold">
                          {displayName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-700">
                        {displayName}
                        {isCurrentUser && (
                          <span className="ml-2 text-xs text-blue-500">(Anda)</span>
                        )}
                      </p>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    {isCurrentUser ? (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full font-medium">
                        {user.role}
                      </span>
                    ) : (
                      <select
                        value={user.role}
                        onChange={e => onChangeRole(user.id, e.target.value as 'admin' | 'user')}
                        disabled={isUpdating || !user.is_active}
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      user.is_active
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {user.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <p className="text-xs text-slate-400">
                      {new Date(user.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      {isCurrentUser ? (
                        <span className="text-xs text-slate-300">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onToggleStatus(user)}
                          disabled={isUpdating}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-50 cursor-pointer ${
                            user.is_active
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {isUpdating
                            ? 'Memproses...'
                            : user.is_active
                            ? 'Nonaktifkan'
                            : 'Aktifkan'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
        <p className="text-xs text-slate-400">
          Menampilkan {users.length} dari {totalCount} user terdaftar
        </p>
      </div>
    </div>
  )
}
