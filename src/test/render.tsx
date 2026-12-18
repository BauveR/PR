import { render, type RenderOptions } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { AppProviders } from '@/app/AppProviders'

interface Options extends Omit<RenderOptions, 'wrapper'> {
  route?: string
}

/** Renderiza dentro de los providers globales y un router en memoria. */
export function renderWithProviders(ui: ReactElement, { route = '/', ...options }: Options = {}) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AppProviders>
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    </AppProviders>
  )
  return render(ui, { wrapper, ...options })
}
