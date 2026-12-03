'use client'

import { Suspense, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff, ArrowLeft, ShieldAlert, LogIn } from 'lucide-react'
import { supabase } from '@/lib/supabase'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const reason = searchParams.get('reason')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [error, setError] = useState(() => {
    if (reason === 'inactive') {
      return 'Akun Anda telah dinonaktifkan oleh administrator. Hubungi admin untuk mengaktifkan kembali.'
    }
    if (reason === 'no_profile') {
      return 'Profil pengguna tidak ditemukan. Hubungi administrator sistem.'
    }
    return ''
  })

  useEffect(() => {
    let active = true
    async function checkExistingSession() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || !active) {
        if (active) setCheckingSession(false)
        return
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('is_active')
        .eq('id', session.user.id)
        .single()

      if (!active) return

      if (prof?.is_active) {
        router.replace('/dashboard')
        return
      }

      await supabase.auth.signOut()
      setCheckingSession(false)
    }

    checkExistingSession()
    return () => { active = false }
  }, [router])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.')
      return
    }

    setLoading(true)
    setError('')

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (authError || !data.user) {
      setError('Email atau password salah.')
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('is_active')
      .eq('id', data.user.id)
      .single()

    if (profileError || !profile) {
      await supabase.auth.signOut()
      setError('Profil pengguna tidak ditemukan. Hubungi administrator sistem.')
      setLoading(false)
      return
    }

    if (!profile.is_active) {
      await supabase.auth.signOut()
      setError('Akun Anda telah dinonaktifkan. Hubungi administrator untuk mengaktifkan kembali.')
      setLoading(false)
      return
    }

    router.replace('/dashboard')
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden" style={{ background: '#050D1A' }}>
      {/* Aviation grid & glow background */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(30,144,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(30,144,255,0.4) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #1E90FF 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #0055CC 0%, transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/landing"
          className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Beranda
        </Link>

        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-7 sm:p-8">
          {/* Header / Branding */}
          <div className="text-center mb-6">
            <div className="mx-auto mb-3.5 w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 shadow-sm">
              <Image src="/airnav-logo.png" alt="AirNav Indonesia" width={40} height={40} className="w-full h-full object-contain" />
            </div>
            <p
              className="text-2xl tracking-widest uppercase leading-none"
              style={{ color: '#0A1628', fontFamily: 'var(--font-display)' }}
            >
              SMARTCHIVE
            </p>
            <p className="text-xs font-medium text-sky-600 mt-1">
              Smart Daily Movement System · East Java Region
            </p>
            <p className="text-slate-500 text-xs mt-2">
              Masuk dengan akun AirNav Anda untuk melanjutkan
            </p>
          </div>

          {checkingSession ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Memeriksa sesi login...
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="nama@airnavindonesia.co.id"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={loading}
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all disabled:opacity-50"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    disabled={loading}
                    className="w-full border border-slate-300 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs leading-relaxed">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl text-white font-semibold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 hover:brightness-110 cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #1E90FF, #0055CC)' }}
              >
                <LogIn className="w-4 h-4" />
                {loading ? 'Memproses...' : 'Masuk ke Sistem'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-5">
          AirNav Indonesia · SmartChive Movement Archive System
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ background: '#050D1A' }} />}>
      <LoginForm />
    </Suspense>
  )
}
