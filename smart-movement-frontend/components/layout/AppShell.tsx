'use client'

import { useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

type Props = {
  children: React.ReactNode
  title: string
  subtitle?: string
  isAdmin: boolean
  fullName: string
  role: string
  currentPath: string
  onLogout: () => void
  actions?: React.ReactNode
}

export default function AppShell({
  children,
  title,
  subtitle,
  isAdmin,
  fullName,
  role,
  currentPath,
  onLogout,
  actions,
}: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen" style={{ background: 'var(--cloud)' }}>
      <Sidebar
        isAdmin={isAdmin}
        currentPath={currentPath}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className="lg:ml-56 min-h-screen flex flex-col">
        <TopBar
          title={title}
          subtitle={subtitle}
          fullName={fullName}
          role={role}
          onLogout={onLogout}
          onMenuClick={() => setMobileOpen(true)}
          actions={actions}
        />
        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
