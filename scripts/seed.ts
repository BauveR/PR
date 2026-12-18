/**
 * Carga los datos demo en el storage configurado (JSON local o Upstash).
 *   npm run seed        → regenera los clientes demo
 *   npm run seed:clear  → borra solo los clientes demo
 */
import { clearDemo, seedDemo } from '../api/_lib/demo/seed'
import { getStorage } from '../api/_lib/storage'

const storage = getStorage()

if (process.argv.includes('--clear')) {
  const removed = await clearDemo(storage)
  process.stdout.write(`Datos demo borrados: ${removed} clientes.\n`)
} else {
  const { clients, links, clicks } = await seedDemo(storage)
  process.stdout.write(`Datos demo cargados: ${clients} clientes, ${links} noticias, ${clicks} clics.\n`)
}
