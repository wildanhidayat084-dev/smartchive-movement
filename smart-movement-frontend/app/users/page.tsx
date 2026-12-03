'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { RefreshCw, Search } from 'lucide-react'
import { useUsers } from '@/lib/users/useUsers'
import { useProfile } from '@/lib/useProfile'
import { UserProfile } from '@/lib/users/types'
import AppShell from '@/components/layout/AppShell'
import UsersTable from '@/components/users/UsersTable'
import UserStatusModal from '@/components/users/UserStatusModal'

export default function UsersPage() {
  const router = useRouter()
  const [confirmToggle, setConfirmToggle] = useState<UserProfile | null>(null)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

  const { profile, isAdmin, loading: profileLoading, logout } = useProfile()
  const {
    users,
    loading,
    updating,
    currentUserId,
    error,
    clearError,
    refresh,
    toggleUserStatus,
    changeUserRole,
  } = useUsers()

  useEffect(() => {
    if (!profileLoading && !isAdmin) {
      router.replace('/dashboard')
    }
  }, [profileLoading, isAdmin, router])

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter(u => {
      const matchName = !q || (u.full_name || '').toLowerCase().includes(q)
      const matchRole = roleFilter === 'all' || u.role === roleFilter
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? u.is_active : !u.is_active)
      return matchName && matchRole && matchStatus
    })
  }, [users, search, roleFilter, statusFilter])

  async function handleConfirmToggle() {
    if (!confirmToggle) return
    const ok = await toggleUserStatus(confirmToggle)
    if (ok) setConfirmToggle(null)
  }

  if (profileLoading || !isAdmin) return null

  const activeCount = users.filter(u => u.is_active).length
  const adminCount = users.filter(u => u.role === 'admin').length

  return (
    <AppShell
      title="MANAGE USER"
      subtitle="Kelola akses, role, dan status pengguna sistem"
      isAdmin={isAdmin}
      fullName={profile?.full_name ?? ''}
      role={profile?.role ?? ''}
      currentPath="/users"
      onLogout={logout}
      actions={
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={clearError} className="font-semibold underline cursor-pointer">
              Tutup
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Total User</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{users.length}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">User Aktif</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{activeCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-medium text-slate-500">Administrator</p>
            <p className="text-2xl font-bold text-blue-600 mt-1">{adminCount}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama pengguna..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value as 'all' | 'admin' | 'user')}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>

        <UsersTable
          users={filteredUsers}
          totalCount={users.length}
          loading={loading}
          updating={updating}
          currentUserId={currentUserId}
          onToggleStatus={setConfirmToggle}
          onChangeRole={changeUserRole}
        />
      </div>

      {confirmToggle && (
        <UserStatusModal
          user={confirmToggle}
          action={confirmToggle.is_active ? 'deactivate' : 'activate'}
          onConfirm={handleConfirmToggle}
          onCancel={() => setConfirmToggle(null)}
        />
      )}
    </AppShell>
  )
}
