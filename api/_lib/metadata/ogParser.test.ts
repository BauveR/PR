import { decodeEntities, extractNewsMeta, readMetaTags } from './ogParser'

const page = 'https://www.diario.example/economia/noticia'

describe('ogParser', () => {
  it('extrae título, medio, fecha e imagen de Open Graph', () => {
    const html = `<head>
      <meta property="og:title" content="Acme abre oficina &amp; contrata">
      <meta content='Diario Ejemplo' property='og:site_name' />
      <meta property="article:published_time" content="2026-12-10T08:30:00+01:00">
      <meta property="og:image" content="/img/foto.jpg">
      <title>Título del documento</title></head>`
    expect(extractNewsMeta(html, page)).toEqual({
      title: 'Acme abre oficina & contrata',
      outlet: 'Diario Ejemplo',
      publishedAt: '2026-12-10T07:30:00.000Z',
      imageUrl: 'https://www.diario.example/img/foto.jpg',
    })
  })

  it('usa alternativas: <title>, dominio como medio, sin fecha ni imagen inválidas', () => {
    const html = '<title>\n  Noticia   de prueba \n</title><meta name="date" content="ayer"><meta property="og:image" content="javascript:alert(1)">'
    expect(extractNewsMeta(html, page)).toEqual({ title: 'Noticia de prueba', outlet: 'diario.example' })
  })

  it('trata el contenido como texto y recorta a los límites del esquema', () => {
    const html = `<meta property="og:title" content="&lt;script&gt;alert(1)&lt;/script&gt;${'x'.repeat(400)}">`
    const { title } = extractNewsMeta(html, page)
    expect(title?.startsWith('<script>alert(1)</script>')).toBe(true)
    expect(title?.length).toBe(300)
  })

  it('lee meta por property, name o itemprop y se queda con la primera', () => {
    const tags = readMetaTags('<meta name="Twitter:Title" content="A"><meta itemprop="datePublished" content="B"><meta name="twitter:title" content="C">')
    expect(Object.fromEntries(tags)).toEqual({ 'twitter:title': 'A', datepublished: 'B' })
  })

  it('decodifica entidades numéricas y deja intactas las desconocidas', () => {
    expect(decodeEntities('caf&#233; &#x1F4F0; &desconocida; &#0;')).toBe('café 📰 &desconocida; &#0;')
  })
})
