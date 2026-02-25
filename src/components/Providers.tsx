'use client'

import { AuthProvider } from '@/lib/auth-context'
import { SiteContentProvider } from '@/lib/site-content-context'
import { ThemeProvider } from '@/lib/theme-context'
import { ReactNode } from 'react'

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <SiteContentProvider>
          {children}
        </SiteContentProvider>
      </ThemeProvider>
    </AuthProvider>
  )
}
