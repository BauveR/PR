import { daysInRange, lastDays } from '@shared/dates'
import { dateRangeSchema } from '@shared/schemas'
import type { DateRange } from '@shared/types'
import { useState, type FormEvent } from 'react'
import { fieldClass } from '@/components/FieldShell'
import { useContent } from '@/content/useContent'

const PRESETS = [7, 30, 90] as const
const presetLabel = { 7: 'last7', 30: 'last30', 90: 'last90' } as const

interface Props {
  range: DateRange
  onChange: (range: DateRange) => void
}

/** Periodo del dashboard: atajos de 7/30/90 días o fechas a medida. */
export function DateRangeFilter({ range, onChange }: Props) {
  const t = useContent().dashboard.filter
  const [draft, setDraft] = useState(range)
  const [invalid, setInvalid] = useState(false)
  const today = lastDays(1).to
  const activePreset = range.to === today ? daysInRange(range) : null

  const pick = (days: number) => {
    const next = lastDays(days)
    setDraft(next)
    setInvalid(false)
    onChange(next)
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const parsed = dateRangeSchema.safeParse(draft)
    setInvalid(!parsed.success)
    if (parsed.success) onChange(parsed.data)
  }

  return (
    <form onSubmit={submit} noValidate>
      <fieldset className="flex flex-wrap items-end gap-3">
        <legend className="sr-only">{t.legend}</legend>
        <div className="glass flex rounded-control p-1">
          {PRESETS.map((days) => (
            <button key={days} type="button" aria-pressed={activePreset === days} onClick={() => pick(days)}
              className="rounded-[0.5rem] px-3 py-1.5 text-sm font-medium aria-pressed:bg-action aria-pressed:text-white">
              {t[presetLabel[days]]}
            </button>
          ))}
        </div>
        {(['from', 'to'] as const).map((key) => (
          <label key={key} className="flex flex-col gap-1 text-sm font-medium">
            {t[key]}
            <input type="date" value={draft[key]} max={today} aria-invalid={invalid || undefined}
              aria-describedby={invalid ? 'range-error' : undefined}
              onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))} className={`${fieldClass} py-1.5`} />
          </label>
        ))}
        <button type="submit" className="rounded-control border border-ink/25 px-3 py-2 text-sm font-medium dark:border-paper/30">
          {t.apply}
        </button>
      </fieldset>
      {invalid && <p id="range-error" role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{t.invalid}</p>}
    </form>
  )
}
