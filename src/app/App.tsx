import { content, defaultLocale } from '@/content'

export function App() {
  const t = content[defaultLocale]
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{t.app.name}</h1>
      <p className="mt-2 text-ink-muted dark:text-paper/80">{t.app.tagline}</p>
    </main>
  )
}
