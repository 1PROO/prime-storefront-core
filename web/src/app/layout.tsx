import type { Metadata } from 'next'
import './globals.css'
import { fetchStoreSettings } from '@/lib/theme'

export const metadata: Metadata = {
  title: 'White-Label Platform',
  description: 'Dynamic E-Commerce and Service Platform',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await fetchStoreSettings()
  const theme = settings?.theme_config || {
    primary_color: '#3b82f6',
    secondary_color: '#10b981',
    layout_style: 'modern'
  }

  return (
    <html lang="en" style={{
      '--color-primary': theme.primary_color,
      '--color-secondary': theme.secondary_color,
    } as React.CSSProperties}>
      <body>
        {children}
      </body>
    </html>
  )
}
