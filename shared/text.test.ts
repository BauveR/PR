import { parseUrlLines } from './links'
import { slugify } from './text'
import { destinationUrl, utmFor } from './utm'

describe('utilidades compartidas', () => {
  it('slugify quita acentos y símbolos', () => {
    expect(slugify('  Crónica Local & Más! ')).toBe('cronica-local-mas')
  })

  it('utmFor usa el medio como source', () => {
    expect(utmFor('Diario del Puerto', ' verano ')).toEqual({ source: 'diario-del-puerto', campaign: 'verano' })
    expect(utmFor('***', 'x').source).toBe('medio')
  })

  it('destinationUrl añade o sustituye los UTM y conserva el resto de la query', () => {
    const utm = { source: 'diario', campaign: 'lanzamiento' }
    expect(destinationUrl({ url: 'https://m.example/n?id=7&utm_source=viejo', utm })).toBe(
      'https://m.example/n?id=7&utm_source=diario&utm_campaign=lanzamiento',
    )
    expect(destinationUrl({ url: 'https://m.example/n' })).toBe('https://m.example/n')
  })

  it('parseUrlLines ignora vacías, quita duplicados e informa de las inválidas', () => {
    const text = ' https://a.example/1 \n\nnoesurl\nhttps://a.example/1\r\nftp://b.example\nhttps://b.example/2'
    expect(parseUrlLines(text)).toEqual({ urls: ['https://a.example/1', 'https://b.example/2'], invalidLines: [3, 5] })
  })
})
