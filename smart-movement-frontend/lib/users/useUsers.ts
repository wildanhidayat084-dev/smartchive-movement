import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { UserProfile } from './types'

export function useUsers() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('id, full_name, role, is_active, created_at')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError('Gagal memuat data pengguna: ' + fetchError.message)
    } else if (data) {
      setUsers(data)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setCurrentUserId(session?.user?.id ?? null)
      })
      fetchUsers()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchUsers])

  async function toggleUserStatus(user: UserProfile): Promise<boolean> {
    setUpdating(user.id)
    setError(null)

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ is_active: !user.is_active })
      .eq('id', user.id)

    if (updateError) {
      setError('Gagal mengubah status user: ' + updateError.message)
      setUpdating(null)
      return false
    }

    await fetchUsers()
    setUpdating(null)
    return true
  }

  async function changeUserRole(userId: string, newRole: 'admin' | 'user') {
    setUpdating(userId)
    setError(null)

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)

    if (updateError) {
      setError('Gagal mengubah role user: ' + updateError.message)
    } else {
      await fetchUsers()
    }

    setUpdating(null)
  }

  return {
    users,
    loading,
    updating,
    currentUserId,
    error,
    clearError: () => setError(null),
    refresh: fetchUsers,
    toggleUserStatus,
    changeUserRole,
  }
}
