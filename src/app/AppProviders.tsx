import type { ReactNode } from 'react'
import { ScrollProvider } from './scroll/ScrollProvider'

export function AppProviders({ children }: { children: ReactNode }) {
  return <ScrollProvider>{children}</ScrollProvider>
}
