import { assertSafeUrl, checkAddresses, isPublicAddress, safeLookup, SsrfError } from './ssrf'

describe('isPublicAddress', () => {
  it.each([
    '127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0',
    '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '::ffff:7f00:1', 'no-es-ip',
  ])('bloquea %s', (ip) => expect(isPublicAddress(ip)).toBe(false))

  it.each(['93.184.216.34', '8.8.8.8', '2606:4700::1111'])('permite %s', (ip) => expect(isPublicAddress(ip)).toBe(true))
})

describe('assertSafeUrl', () => {
  it.each([
    'ftp://medio.example/a', 'file:///etc/passwd', 'javascript:alert(1)', 'no es url',
    'http://localhost/', 'http://api.localhost/', 'http://servidor.internal/', 'http://intranet/',
    'http://169.254.169.254/latest/meta-data/', 'http://metadata.google.internal/', 'http://127.0.0.1/',
    'http://2130706433/', 'http://0x7f.0.0.1/', 'http://[::1]/', 'http://[::ffff:127.0.0.1]/',
    'http://user:pass@medio.example/', 'http://medio.example:8080/', 'https://medio.example:22/',
  ])('bloquea %s', (url) => expect(() => assertSafeUrl(url)).toThrow(SsrfError))

  it('permite http/https públicos en los puertos estándar', () => {
    expect(assertSafeUrl('https://www.medio.example/noticia?id=1').hostname).toBe('www.medio.example')
    expect(assertSafeUrl('http://medio.example:80/').port).toBe('')
    expect(assertSafeUrl('http://93.184.216.34/').hostname).toBe('93.184.216.34')
  })
})

describe('resolución DNS', () => {
  it('rechaza si alguna dirección resuelta es privada (DNS rebinding)', () => {
    expect(() => checkAddresses([{ address: '8.8.8.8', family: 4 }, { address: '10.0.0.1', family: 4 }])).toThrow(SsrfError)
    expect(() => checkAddresses([])).toThrow(SsrfError)
    expect(checkAddresses([{ address: '8.8.8.8', family: 4 }])).toHaveLength(1)
  })

  it('safeLookup rechaza nombres que resuelven a loopback', async () => {
    const error = await new Promise((resolve) => safeLookup('localhost', {}, (e) => resolve(e)))
    expect(error).toBeInstanceOf(SsrfError)
  })
})
