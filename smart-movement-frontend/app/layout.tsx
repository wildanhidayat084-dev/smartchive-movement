import type { Metadata } from 'next'
import { Bebas_Neue, IBM_Plex_Sans } from 'next/font/google'
import './globals.css'

const ibmPlex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-ibm',
})

const bebasNeue = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-bebas',
})

export const metadata: Metadata = {
  title: {
    default: 'SmartChive · Smart Daily Movement System',
    template: '%s · SmartChive',
  },
  description: 'Aviation Daily Movement Archive & Coverage Monitoring System — AirNav Indonesia East Java Region',
  icons: {
    icon: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <body className={`${ibmPlex.variable} ${bebasNeue.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}