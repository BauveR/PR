import { fill } from './format'

describe('fill', () => {
  it('sustituye las claves y deja intactas las desconocidas', () => {
    expect(fill('Editar {name} ({n})', { name: 'Acme', n: 3 })).toBe('Editar Acme (3)')
    expect(fill('Hola {nadie}', {})).toBe('Hola {nadie}')
  })
})

describe('formatDate', () => {
  it('formatea según el idioma, en UTC', async () => {
    const { formatDate } = await import('./format')
    expect(formatDate('2026-12-01T23:30:00.000Z', 'en')).toBe('1 Dec 2026')
    expect(formatDate('2026-12-01T23:30:00.000Z', 'es')).toMatch(/1 dic 2026/)
  })
})
