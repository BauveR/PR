import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useContent } from '@/content/useContent'
import { ApiError } from '@/lib/api'
import { useSession } from './sessionContext'

export function LoginPage() {
  const t = useContent().auth
  const { status, login } = useSession()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  if (status === 'authenticated') return <Navigate to={from} replace />

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await login(String(new FormData(event.currentTarget).get('password') ?? ''))
    } catch (err) {
      const invalid = err instanceof ApiError && err.code === 'invalid_credentials'
      setError(invalid ? t.errors.invalidCredentials : t.errors.generic)
      setPending(false)
    }
  }

  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t.title}</h1>
        <p className="mt-2 text-ink-muted dark:text-paper/80">{t.intro}</p>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <label htmlFor="password" className="font-medium">
          {t.passwordLabel}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'login-error' : undefined}
          className="rounded-xl border border-ink/20 bg-white px-3 py-2 text-ink dark:bg-night dark:text-paper"
        />
        {error && (
          <p id="login-error" role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending} className="rounded-xl bg-accent px-4 py-2 font-semibold text-white disabled:opacity-60">
          {pending ? t.submitting : t.submit}
        </button>
      </form>
    </main>
  )
}
