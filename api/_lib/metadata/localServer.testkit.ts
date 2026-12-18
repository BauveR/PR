import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo, LookupFunction } from 'node:net'

/** Servidor HTTP local para probar safeGet sin salir a internet. */
export async function startServer(listener: RequestListener): Promise<{ server: Server; port: string }> {
  const server = createServer(listener)
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { server, port: String((server.address() as AddressInfo).port) }
}

/** SOLO TESTS: resuelve cualquier host a 127.0.0.1 (la guarda real se prueba aparte). */
export const loopbackLookup: LookupFunction = (_host, options, callback) => {
  if ((options as { all?: boolean }).all) {
    return (callback as (e: null, a: { address: string; family: number }[]) => void)(null, [{ address: '127.0.0.1', family: 4 }])
  }
  callback(null, '127.0.0.1', 4)
}
