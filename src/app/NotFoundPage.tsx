import { Link } from 'react-router'
import { useContent } from '@/content/useContent'

export function NotFoundPage() {
  const t = useContent().notFound
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-4 px-4">
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <p className="text-ink-muted dark:text-paper/80">{t.body}</p>
      <Link to="/" className="font-medium text-accent underline underline-offset-4">
        {t.backHome}
      </Link>
    </main>
  )
}
