import type { ReactNode } from 'react'
import { SessionProvider } from '@/features/auth/SessionProvider'
import { ScrollProvider } from './scroll/ScrollProvider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ScrollProvider>
      <SessionProvider>{children}</SessionProvider>
    </ScrollProvider>
  )
}
