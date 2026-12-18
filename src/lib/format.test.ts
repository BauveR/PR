import { fill } from './format'

describe('fill', () => {
  it('sustituye las claves y deja intactas las desconocidas', () => {
    expect(fill('Editar {name} ({n})', { name: 'Acme', n: 3 })).toBe('Editar Acme (3)')
    expect(fill('Hola {nadie}', {})).toBe('Hola {nadie}')
  })
})
