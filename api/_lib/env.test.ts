import { isVercel, readAuthEnv, readUpstashEnv, ServerConfigError } from './env'

const url = 'https://example-redis.upstash.io'

describe('env del servidor', () => {
  it('sin variables de Upstash devuelve null', () => {
    expect(readUpstashEnv({})).toBeNull()
    expect(readUpstashEnv({ UPSTASH_REDIS_REST_URL: '', UPSTASH_REDIS_REST_TOKEN: '' })).toBeNull()
  })

  it('devuelve las credenciales cuando están las dos', () => {
    expect(readUpstashEnv({ UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: 'tok' })).toEqual({
      url,
      token: 'tok',
    })
  })

  it('falla con un error genérico si falta una o la URL no es https', () => {
    const cases = [
      { UPSTASH_REDIS_REST_URL: url },
      { UPSTASH_REDIS_REST_TOKEN: 'tok' },
      { UPSTASH_REDIS_REST_URL: 'http://insecure.example', UPSTASH_REDIS_REST_TOKEN: 'tok' },
    ]
    for (const env of cases) {
      expect(() => readUpstashEnv(env)).toThrow(ServerConfigError)
      expect(() => readUpstashEnv(env)).toThrow('Invalid server configuration')
    }
  })

  it('detecta si se ejecuta en Vercel', () => {
    expect(isVercel({ VERCEL: '1' })).toBe(true)
    expect(isVercel({})).toBe(false)
  })
})

describe('readAuthEnv', () => {
  const secret = 'k'.repeat(32)

  it('devuelve contraseña y secreto válidos', () => {
    expect(readAuthEnv({ ADMIN_PASSWORD: 'una-clave', REPORT_TOKEN_SECRET: secret })).toEqual({
      adminPassword: 'una-clave',
      secret,
    })
  })

  it('falla si faltan, la contraseña es corta o el secreto tiene menos de 32 caracteres', () => {
    for (const env of [{}, { ADMIN_PASSWORD: 'corta', REPORT_TOKEN_SECRET: secret }, { ADMIN_PASSWORD: 'una-clave', REPORT_TOKEN_SECRET: 'corto' }]) {
      expect(() => readAuthEnv(env)).toThrow(ServerConfigError)
    }
  })
})

