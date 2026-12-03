'use client'

import Image from 'next/image'
import Link from 'next/link'
import { LayoutDashboard, FileSpreadsheet, UploadCloud, Users, X } from 'lucide-react'

type NavItem = {
  label: string
  href: string
  adminOnly?: boolean
  icon: React.ReactNode
}

type Props = {
  isAdmin: boolean
  currentPath: string
  mobileOpen?: boolean
  onClose?: () => void
}

const NAV: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  {
    label: 'Daftar File',
    href: '/files',
    icon: <FileSpreadsheet className="w-4 h-4" />,
  },
  {
    label: 'Upload File',
    href: '/upload',
    adminOnly: true,
    icon: <UploadCloud className="w-4 h-4" />,
  },
  {
    label: 'Manage User',
    href: '/users',
    adminOnly: true,
    icon: <Users className="w-4 h-4" />,
  },
]

const NAVY = '#0A1628'
const NAVY_LIGHT = '#112240'
const NAVY_MUTED = '#1E3A5F'
const SKY = '#1E90FF'
const TEXT_MUTED = '#94A3B8'

export default function Sidebar({ isAdmin, currentPath, mobileOpen = false, onClose }: Props) {
  const items = NAV.filter(i => !i.adminOnly || isAdmin)

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full w-56 flex flex-col z-50 shadow-2xl transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: NAVY }}
      >
        {/* Logo */}
        <div className="px-4 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${NAVY_MUTED}` }}>
          <Link href="/dashboard" onClick={onClose} className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 bg-white flex items-center justify-center p-1">
              <Image src="/airnav-logo.png" alt="AirNav" width={32} height={32} className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <p
                className="text-white text-base tracking-widest leading-none uppercase truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                SMARTCHIVE
              </p>
              <p className="text-[11px] mt-0.5 truncate" style={{ color: TEXT_MUTED }}>
                AIRNAV Indonesia
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <p
            className="text-[11px] font-semibold px-2 pb-2 uppercase tracking-widest"
            style={{ color: TEXT_MUTED, opacity: 0.7 }}
          >
            Menu
          </p>
          {items.map(item => {
            const active = currentPath === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'text-white shadow-md shadow-blue-500/20'
                    : 'text-[#94A3B8] hover:bg-[#1E3A5F] hover:text-white'
                }`}
                style={active ? { background: SKY } : undefined}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
                {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white shrink-0" />}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="px-3 pb-5">
          <div
            className="mb-3"
            style={{
              height: 1,
              background: `linear-gradient(to right, transparent, ${NAVY_MUTED}, transparent)`,
            }}
          />
          <div
            className="px-3 py-2.5 rounded-xl"
            style={{ background: NAVY_LIGHT, border: `1px solid ${NAVY_MUTED}` }}
          >
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-green-400 shrink-0 animate-pulse" />
              <p className="text-white text-xs font-semibold">East Java Region</p>
            </div>
            <p className="text-[11px] pl-4" style={{ color: TEXT_MUTED }}>
              6 Bandara · Movement Archive
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
