import { content, defaultLocale } from '@/content'

export function App() {
  const t = content[defaultLocale]
  return (
    <main>
      <h1>{t.app.name}</h1>
      <p>{t.app.tagline}</p>
    </main>
  )
}
