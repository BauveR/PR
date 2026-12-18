import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, expect, vi } from 'vitest'
import * as matchers from 'vitest-axe/matchers'
import { installBrowserMocks } from './mocks/browser'
import { mockFetch } from './fetch'
import './mocks/libs'

expect.extend(matchers)

beforeEach(() => {
  vi.clearAllMocks()
  installBrowserMocks()
  localStorage.clear()
  document.documentElement.className = ''
  // Ningún test hace peticiones reales: cada test define sus respuestas con mockFetch()
  mockFetch({})
})

afterEach(() => cleanup())
