import { content } from '@/content'

describe('content', () => {
  it('define los mismos textos en todos los idiomas', () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        typeof v === 'object' && v !== null ? keys(v).map((s) => `${k}.${s}`) : [k],
      )
    expect(keys(content.ca)).toEqual(keys(content.es))
    expect(keys(content.en)).toEqual(keys(content.es))
  })
})
