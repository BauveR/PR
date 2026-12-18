import type { ReactNode } from 'react'
import { SessionProvider } from '@/features/auth/SessionProvider'
import { ScrollProvider } from './scroll/ScrollProvider'
import { ThemeProvider } from './theme/ThemeProvider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ScrollProvider>
        <SessionProvider>{children}</SessionProvider>
      </ScrollProvider>
    </ThemeProvider>
  )
}
