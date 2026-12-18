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

describe('formatos del dashboard', () => {
  it('números, fechas cortas y países según el idioma', async () => {
    const { countryName, formatNumber, formatShortDate } = await import('./format')
    expect(formatNumber(12345, 'es')).toBe('12.345')
    expect(formatNumber(12345, 'en')).toBe('12,345')
    expect(formatShortDate('2026-12-05', 'en')).toBe('5 Dec')
    expect(countryName('ES', 'es')).toBe('España')
    expect(countryName('ES', 'en')).toBe('Spain')
    expect(countryName('no válido', 'es')).toBe('no válido')
  })
})

describe('plural', () => {
  it('elige la forma del idioma y formatea la cifra', async () => {
    const { plural } = await import('./format')
    const forms = { one: '{count} clic en {outlet}', other: '{count} clics en {outlet}' }
    expect(plural(forms, 1, 'es', { outlet: 'Diario' })).toBe('1 clic en Diario')
    expect(plural(forms, 1351, 'es', { outlet: 'Diario' })).toBe('1351 clics en Diario')
    expect(plural({ one: '{count} item', other: '{count} items' }, 1351, 'en')).toBe('1,351 items')
  })
})
