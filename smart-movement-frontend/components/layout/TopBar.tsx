'use client'

import { useEffect, useState } from 'react'
import { Menu, LogOut } from 'lucide-react'

const NAVY = '#0A1628'
const SKY = '#1E90FF'
const TEXT_MUTED = '#94A3B8'
const BORDER = '#E2E8F0'
const CLOUD = '#F0F4F8'

type Props = {
  title: string
  subtitle?: string
  fullName: string
  role: string
  onLogout: () => void
  onMenuClick?: () => void
  actions?: React.ReactNode
}

export default function TopBar({
  title,
  subtitle,
  fullName,
  role,
  onLogout,
  onMenuClick,
  actions,
}: Props) {
  const [time, setTime] = useState<Date | null>(null)

  useEffect(() => {
    const init = setTimeout(() => setTime(new Date()), 0)
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => {
      clearTimeout(init)
      clearInterval(timer)
    }
  }, [])

  const dateStr = time
    ? time.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—'

  const timeStr = time
    ? time.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '--:--:--'

  const initial = fullName?.trim()?.charAt(0)?.toUpperCase() || '?'

  return (
    <header
      className="h-16 bg-white border-b flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 gap-3"
      style={{ borderColor: BORDER }}
    >
      {/* Left: Hamburger + Title */}
      <div className="flex items-center gap-3 min-w-0">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Buka menu navigasi"
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <div className="min-w-0">
          <h1
            className="text-lg sm:text-xl font-bold tracking-widest leading-none uppercase truncate"
            style={{ color: NAVY, fontFamily: 'var(--font-display)', letterSpacing: '0.1em' }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs mt-0.5 truncate" style={{ color: TEXT_MUTED }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {actions}

        {/* Live Clock */}
        <div
          className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{ background: CLOUD, border: `1px solid ${BORDER}` }}
        >
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shrink-0" />
          <div>
            <p className="text-xs font-semibold leading-none" style={{ color: NAVY }}>
              {timeStr}{' '}
              <span className="font-normal" style={{ color: TEXT_MUTED }}>WIB</span>
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: TEXT_MUTED }}>
              {dateStr}
            </p>
          </div>
        </div>

        <div className="hidden sm:block w-px h-8 shrink-0" style={{ background: BORDER }} />

        {/* User Info */}
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0 select-none"
            style={{
              background: `linear-gradient(135deg, ${SKY}, #0055CC)`,
              boxShadow: '0 2px 8px rgba(30,144,255,0.3)',
            }}
          >
            {initial}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold leading-tight max-w-36 truncate" style={{ color: NAVY }}>
              {fullName || 'User'}
            </p>
            <span
              className="text-[11px] px-1.5 py-0.5 rounded-md font-medium capitalize inline-block"
              style={{
                background: role === 'admin'
                  ? 'rgba(30,144,255,0.1)'
                  : 'rgba(148,163,184,0.12)',
                color: role === 'admin' ? SKY : TEXT_MUTED,
              }}
            >
              {role || 'user'}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-medium transition-colors duration-150 bg-red-500/8 text-red-500 border border-red-500/15 hover:bg-red-500/15 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
