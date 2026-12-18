import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, expect } from 'vitest'
import * as matchers from 'vitest-axe/matchers'
import { installBrowserMocks } from './mocks/browser'
import './mocks/libs'

expect.extend(matchers)
installBrowserMocks()
afterEach(() => cleanup())
