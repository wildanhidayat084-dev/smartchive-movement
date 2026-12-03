'use client'

import { useState } from 'react'
import { useFiles } from '@/lib/dashboard/useFiles'
import { useCoverage } from '@/lib/dashboard/useCoverage'
import { useProfile } from '@/lib/useProfile'
import { parseDateParts } from '@/lib/dashboard/helpers'
import { exportCoverageToExcel } from '@/lib/dashboard/exportCoverage'
import AppShell from '@/components/layout/AppShell'
import FilterBar from '@/components/dashboard/FilterBar'
import KpiCards from '@/components/dashboard/KpiCards'
import CabangCoverage from '@/components/dashboard/CabangCoverage'
import CalendarView from '@/components/dashboard/CalendarView'
import YearView from '@/components/dashboard/YearView'
import BarChartView from '@/components/dashboard/BarChartView'
import MissingList from '@/components/dashboard/MissingList'
import FileList from '@/components/dashboard/FileList'

export default function DashboardPage() {
  const now = new Date()
  const [selectedYear, setSelectedYear] = useState(now.getFullYear())
  const [selectedMonth, setSelectedMonth] = useState<number | null>(now.getMonth() + 1)
  const [selectedCabang, setSelectedCabang] = useState('ALL')

  const { profile, loading: profileLoading, isAdmin, logout } = useProfile()
  const { files, loading, error, lastUpdate, refresh } = useFiles()
  const {
    filteredFiles, uploadedDateCabang,
    kpi, cabangCoverage, barData,
  } = useCoverage(files, selectedYear, selectedMonth, selectedCabang)

  const availableYears = Array.from(
    new Set(files.map(f => parseDateParts(f.file_tanggal).year))
  ).sort((a, b) => b - a)
  if (!availableYears.includes(selectedYear)) availableYears.unshift(selectedYear)

  function handleExport() {
    exportCoverageToExcel({
      year: selectedYear,
      month: selectedMonth,
      cabang: selectedCabang,
      kpi,
      cabangCoverage,
      files: filteredFiles,
    })
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--cloud)' }}>
        <div className="text-center">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: 'var(--sky)' }}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2A1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1l3.5 1v-1.5L13 19v-5.5l8 2.5z" />
            </svg>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-light)' }}>Memuat sistem...</p>
        </div>
      </div>
    )
  }

  return (
    <AppShell
      title="DATA COVERAGE DASHBOARD"
      subtitle={`Last update: ${lastUpdate}`}
      isAdmin={isAdmin}
      fullName={profile?.full_name ?? ''}
      role={profile?.role ?? ''}
      currentPath="/dashboard"
      onLogout={logout}
    >
      <div className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600 flex items-center justify-between">
            <span>Gagal memuat data: {error}</span>
            <button
              type="button"
              onClick={refresh}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Coba lagi
            </button>
          </div>
        )}

        <FilterBar
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          selectedCabang={selectedCabang}
          availableYears={availableYears}
          loading={loading}
          onYearChange={setSelectedYear}
          onMonthChange={setSelectedMonth}
          onCabangChange={setSelectedCabang}
          onRefresh={refresh}
          onExport={handleExport}
          onReset={() => setSelectedCabang('ALL')}
        />

        <KpiCards
          kpi={kpi}
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          selectedCabang={selectedCabang}
        />

        {selectedCabang === 'ALL' && (
          <CabangCoverage
            data={cabangCoverage}
            onSelectCabang={setSelectedCabang}
          />
        )}

        {selectedMonth ? (
          <CalendarView
            year={selectedYear}
            month={selectedMonth}
            selectedCabang={selectedCabang}
            uploadedDateCabang={uploadedDateCabang}
            files={files}
            isAdmin={isAdmin}
          />
        ) : (
          <YearView
            year={selectedYear}
            selectedCabang={selectedCabang}
            uploadedDateCabang={uploadedDateCabang}
            files={files}
            isAdmin={isAdmin}
            onSelectMonth={setSelectedMonth}
          />
        )}

        <BarChartView
          data={barData}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          selectedCabang={selectedCabang}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MissingList
            missing={kpi.missing}
            selectedCabang={selectedCabang}
            isAdmin={isAdmin}
          />
          <FileList files={filteredFiles} loading={loading} />
        </div>
      </div>
    </AppShell>
  )
}
