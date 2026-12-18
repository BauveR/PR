import { configDefaults, defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

/** Copias en conflicto de iCloud/Finder ("archivo 2.ts"): nunca son código del proyecto. */
const SYNC_COPIES = ['**/* [0-9].*', '**/* [0-9]/**']

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      projects: [
        {
          extends: true,
          test: {
            name: 'web',
            environment: 'jsdom',
            setupFiles: ['./src/test/setup.ts'],
            include: ['src/**/*.test.{ts,tsx}'],
            exclude: [...configDefaults.exclude, ...SYNC_COPIES],
            css: false,
          },
        },
        {
          extends: true,
          test: {
            name: 'api',
            environment: 'node',
            include: ['api/**/*.test.ts', 'shared/**/*.test.ts', 'dev/**/*.test.ts'],
            exclude: [...configDefaults.exclude, ...SYNC_COPIES],
            unstubEnvs: true,
            restoreMocks: true,
          },
        },
      ],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html', 'lcov'],
        include: ['src/**/*.{ts,tsx}', 'shared/**/*.ts', 'api/**/*.ts'],
        exclude: ['src/main.tsx', 'src/test/**', '**/*.d.ts', '**/*.test.{ts,tsx}', '**/*.testkit.ts', ...SYNC_COPIES],
        thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
      },
    },
  }),
)
