'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export type Profile = {
  id: string
  full_name: string
  role: 'admin' | 'user'
  is_active: boolean
}

export function useProfile() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function fetchProfile() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        if (active) {
          setLoading(false)
          router.replace('/login')
        }
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_active')
        .eq('id', session.user.id)
        .single()

      if (!active) return

      if (error || !data) {
        await supabase.auth.signOut()
        setLoading(false)
        router.replace('/login?reason=no_profile')
        return
      }

      if (!data.is_active) {
        await supabase.auth.signOut()
        setLoading(false)
        router.replace('/login?reason=inactive')
        return
      }

      setProfile(data)
      setLoading(false)
    }

    fetchProfile()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setProfile(null)
        router.replace('/login')
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [router])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    router.replace('/login')
  }, [router])

  const isAdmin = profile?.role === 'admin'
  const isUser = profile?.role === 'user'

  return { profile, loading, isAdmin, isUser, logout }
}
