import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, expect, vi } from 'vitest'
import * as matchers from 'vitest-axe/matchers'
import { installBrowserMocks } from './mocks/browser'
import './mocks/libs'

expect.extend(matchers)

beforeEach(() => {
  vi.clearAllMocks()
  installBrowserMocks()
})

afterEach(() => cleanup())
