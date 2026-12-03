'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { BarChart3, CalendarDays, Cloud, Lock, Search, UploadCloud } from 'lucide-react'
import { supabase } from '@/lib/supabase'

const AIRPORTS = [
  { code: 'WARR', name: 'Juanda', city: 'Surabaya' },
  { code: 'WARD', name: 'Dhoho', city: 'Kediri' },
  { code: 'WADY', name: 'Banyuwangi', city: 'Banyuwangi' },
  { code: 'WARA', name: 'Abdul Rachman Saleh', city: 'Malang' },
  { code: 'WART', name: 'Trunojoyo', city: 'Sumenep' },
  { code: 'WARY', name: 'Harun Thohir', city: 'Bawean' },
]

const FEATURES = [
  {
    icon: <UploadCloud className="w-6 h-6 text-sky-400" />,
    title: 'Upload & Storage',
    desc: 'Upload file Excel movement harian per cabang dengan validasi kolom otomatis, preview isi file, dan duplicate detection.',
  },
  {
    icon: <BarChart3 className="w-6 h-6 text-sky-400" />,
    title: 'Coverage Dashboard',
    desc: 'Monitor kelengkapan data harian per cabang dengan indikator jatuh tempo, grafik bar, dan export laporan Excel.',
  },
  {
    icon: <CalendarDays className="w-6 h-6 text-sky-400" />,
    title: 'Calendar & Heatmap',
    desc: 'Lihat tanggal mana yang sudah lengkap dan mana yang kosong. Klik tanggal untuk detail, preview, atau upload langsung.',
  },
  {
    icon: <Search className="w-6 h-6 text-sky-400" />,
    title: 'Search & Excel Inspector',
    desc: 'Cari dan filter arsip berdasarkan nama, cabang, bulan, dan tahun, serta inspeksi isi sheet langsung di browser.',
  },
  {
    icon: <Lock className="w-6 h-6 text-sky-400" />,
    title: 'Role-Based Access',
    desc: 'Admin dapat upload & kelola data maupun pengguna. User hanya dapat melihat & download. Keamanan terjaga penuh.',
  },
  {
    icon: <Cloud className="w-6 h-6 text-sky-400" />,
    title: 'Cloud-Based Archive',
    desc: 'Data tersimpan aman di cloud storage dengan tautan unduhan bertanda tangan dan kontrol akses terpusat.',
  },
]

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false)
  const [time, setTime] = useState<Date | null>(null)
  const [hasSession, setHasSession] = useState(false)

  useEffect(() => {
    const init = setTimeout(() => setTime(new Date()), 0)
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    const timer = setInterval(() => setTime(new Date()), 1000)

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setHasSession(true)
    })

    return () => {
      clearTimeout(init)
      window.removeEventListener('scroll', onScroll)
      clearInterval(timer)
    }
  }, [])

  const ctaHref = hasSession ? '/dashboard' : '/login'
  const ctaLabel = hasSession ? 'Buka Dashboard' : 'Masuk ke Sistem'

  return (
    <div style={{ background: '#050D1A', color: 'white', fontFamily: 'var(--font-sans)', overflowX: 'hidden' }}>
      {/* Navbar */}
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          transition: 'all 0.3s',
          background: scrolled ? 'rgba(5,13,26,0.95)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : 'none',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white flex items-center justify-center p-1">
            <Image src="/airnav-logo.png" alt="AirNav" width={32} height={32} className="w-full h-full object-contain" />
          </div>
          <div>
            <p
              className="text-white text-base tracking-widest leading-none uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              SMARTCHIVE
            </p>
            <p className="text-slate-400 text-[11px] mt-0.5">AIRNAV Indonesia</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
            {time
              ? `${time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB`
              : '--:--:-- WIB'}
          </div>
          <Link
            href={ctaHref}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white transition-transform hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #1E90FF, #0055CC)',
              boxShadow: '0 4px 16px rgba(30,144,255,0.3)',
            }}
          >
            {ctaLabel}
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center">
        <div className="absolute inset-0">
          <Image src="/hero-plane.png" alt="AirNav Indonesia Aviation" fill priority className="object-cover" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(135deg, rgba(5,13,26,0.97) 0%, rgba(5,13,26,0.82) 45%, rgba(5,13,26,0.50) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to top, rgba(5,13,26,1) 0%, transparent 60%)' }}
          />
          <div
            className="absolute inset-0 opacity-6"
            style={{
              backgroundImage:
                'linear-gradient(rgba(30,144,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(30,144,255,0.4) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 sm:px-8 pt-28 pb-20">
          <div className="max-w-2xl">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold mb-7"
              style={{
                background: 'rgba(30,144,255,0.12)',
                border: '1px solid rgba(30,144,255,0.3)',
                color: '#60B4FF',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#60B4FF] inline-block" />
              AIRNAV Indonesia · East Java Region
            </div>

            <h1
              className="text-white mb-6"
              style={{
                fontSize: 'clamp(48px, 8vw, 80px)',
                fontFamily: 'var(--font-display)',
                letterSpacing: '0.04em',
                lineHeight: 0.95,
              }}
            >
              SMARTCHIVE
              <br />
              <span style={{ color: '#1E90FF' }}>DAILY MOVEMENT</span>
              <br />
              ARCHIVE SYSTEM
            </h1>

            <p className="text-base text-slate-300 leading-relaxed mb-9 max-w-xl">
              Sistem terpadu pengarsipan, validasi, monitoring coverage, dan inspeksi data movement
              penerbangan harian seluruh bandara Wilayah Jawa Timur.
            </p>

            <div className="flex gap-10 mb-10">
              {[
                { value: '6', label: 'Bandara' },
                { value: '365', label: 'Hari/Tahun' },
                { value: '24/7', label: 'Online' },
              ].map(s => (
                <div key={s.label}>
                  <p
                    className="text-4xl text-[#1E90FF] leading-none tracking-wider"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {s.value}
                  </p>
                  <p className="text-[11px] text-slate-400 uppercase tracking-[0.2em] mt-1">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex gap-3 flex-wrap">
              <Link
                href={ctaHref}
                className="px-8 py-3.5 rounded-2xl text-sm font-bold text-white transition-all hover:-translate-y-0.5 flex items-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #1E90FF, #0055CC)',
                  boxShadow: '0 8px 32px rgba(30,144,255,0.35)',
                }}
              >
                {ctaLabel} →
              </Link>
              <button
                type="button"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-3.5 rounded-2xl text-sm font-semibold text-white border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
              >
                Pelajari Lebih Lanjut ↓
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Airport Section */}
      <section className="py-20 px-6 sm:px-8" style={{ background: 'linear-gradient(180deg, #050D1A 0%, #0A1628 100%)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[11px] font-bold tracking-[0.3em] text-[#1E90FF] uppercase mb-3">
              Coverage Area
            </p>
            <h2 className="text-4xl text-white tracking-wider" style={{ fontFamily: 'var(--font-display)' }}>
              6 BANDARA WILAYAH JAWA TIMUR
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {AIRPORTS.map(airport => (
              <div
                key={airport.code}
                className="p-5 rounded-2xl transition-all duration-200 hover:-translate-y-1"
                style={{
                  background: 'rgba(30,144,255,0.05)',
                  border: '1px solid rgba(30,144,255,0.15)',
                }}
              >
                <div className="flex justify-between items-start mb-3">
                  <span
                    className="text-3xl text-[#1E90FF] tracking-widest"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {airport.code}
                  </span>
                  <span
                    className="w-2 h-2 rounded-full bg-green-400 inline-block mt-1.5"
                    style={{ boxShadow: '0 0 8px #4ADE80' }}
                  />
                </div>
                <p className="text-sm font-semibold text-white mb-1">{airport.name}</p>
                <p className="text-xs text-slate-400">{airport.city}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6 sm:px-8" style={{ background: '#050D1A' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[11px] font-bold tracking-[0.3em] text-[#1E90FF] uppercase mb-3">
              Fitur Sistem
            </p>
            <h2 className="text-4xl text-white tracking-wider mb-3" style={{ fontFamily: 'var(--font-display)' }}>
              SEMUA YANG ANDA BUTUHKAN
            </h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
              Dirancang khusus untuk kebutuhan monitoring data movement penerbangan harian AIRNAV Indonesia.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl transition-all duration-200 hover:-translate-y-1 bg-white/[0.03] border border-white/[0.07] hover:bg-[#1E90FF]/10 hover:border-[#1E90FF]/30"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-[#1E90FF]/10">
                  {f.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        className="py-20 px-6 sm:px-8 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0A2040 100%)' }}
      >
        <div
          className="absolute inset-0 opacity-4"
          style={{
            backgroundImage:
              'linear-gradient(rgba(30,144,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(30,144,255,0.5) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative max-w-xl mx-auto text-center">
          <div className="w-18 h-18 rounded-2xl overflow-hidden bg-white mx-auto mb-6 p-2">
            <Image src="/airnav-logo.png" alt="AirNav" width={56} height={56} className="w-full h-full object-contain" />
          </div>
          <h2 className="text-5xl text-white tracking-wider mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            SIAP MEMULAI?
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed mb-8">
            Akses sistem monitoring data movement penerbangan AIRNAV Indonesia East Java Region.
            Login dengan akun yang telah diberikan oleh administrator.
          </p>
          <Link
            href={ctaHref}
            className="inline-block px-10 py-4 rounded-2xl text-sm font-bold text-white transition-transform hover:scale-105"
            style={{
              background: 'linear-gradient(135deg, #1E90FF, #0055CC)',
              boxShadow: '0 8px 32px rgba(30,144,255,0.35)',
            }}
          >
            {ctaLabel} Sekarang →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="px-6 sm:px-8 py-6 flex items-center justify-between flex-wrap gap-3"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: '#050D1A' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg overflow-hidden bg-white p-0.5">
            <Image src="/airnav-logo.png" alt="AirNav" width={24} height={24} className="w-full h-full object-contain" />
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            <span className="text-white font-semibold">AIRNAV Indonesia</span> · East Java Region
          </p>
        </div>
        <p className="text-xs text-slate-500">
          SmartChive · Smart Daily Movement Archive System · {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  )
}
