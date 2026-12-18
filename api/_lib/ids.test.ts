import { idSchema, slugSchema } from '../../shared/primitives'
import { newId, newSlug } from './ids'

describe('ids', () => {
  it('genera ids válidos y únicos', () => {
    const ids = Array.from({ length: 500 }, newId)
    expect(new Set(ids).size).toBe(500)
    expect(ids.every((id) => idSchema.safeParse(id).success)).toBe(true)
  })

  it('genera slugs base62 válidos y únicos', () => {
    const slugs = Array.from({ length: 500 }, () => newSlug())
    expect(new Set(slugs).size).toBe(500)
    expect(slugs.every((s) => slugSchema.safeParse(s).success && s.length === 8)).toBe(true)
  })
})
