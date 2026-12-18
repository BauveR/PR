import { newsUrl } from './primitives'

/** Texto pegado (un enlace por línea) → URLs válidas sin duplicados y números de línea inválidos. */
export function parseUrlLines(text: string): { urls: string[]; invalidLines: number[] } {
  const urls: string[] = []
  const invalidLines: number[] = []
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim()
    if (!line) return
    if (!newsUrl.safeParse(line).success) invalidLines.push(index + 1)
    else if (!urls.includes(line)) urls.push(line)
  })
  return { urls, invalidLines }
}
