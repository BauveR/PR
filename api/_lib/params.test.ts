import { pathParam } from './params'

describe('pathParam', () => {
  it('lee el parámetro de la query o del último segmento', () => {
    expect(pathParam(new Request('https://x.example/api/r/abc?slug=xyz'), 'slug')).toBe('xyz')
    expect(pathParam(new Request('https://x.example/r/abc123'), 'slug')).toBe('abc123')
  })

  it('falla con 400 si no hay valor', () => {
    expect(() => pathParam(new Request('https://x.example/'), 'slug')).toThrow('missing_param')
  })
})
