import { computeStats, type ClientStats } from '@shared/stats'
import { makeClick, makeLink } from './factories'

/** Estadísticas realistas para los tests del dashboard (calculadas, no inventadas a mano). */
export function makeStats(): ClientStats {
  const a = makeLink({ id: 'link_a001', title: 'Acme crece un 30 %', outlet: 'Diario Uno', url: 'https://diario.example/a' })
  const b = makeLink({ id: 'link_b001', title: 'Entrevista a Acme', outlet: 'Revista Dos' })
  const at = (d: string) => `2026-12-${d}T10:00:00.000Z`
  return computeStats([a, b], [
    makeClick({ linkId: a.id, at: at('01'), device: 'mobile', country: 'ES' }),
    makeClick({ linkId: a.id, at: at('02'), device: 'desktop', country: 'MX' }),
    makeClick({ linkId: a.id, at: at('03'), device: 'mobile' }),
    makeClick({ linkId: b.id, at: at('03'), device: 'tablet', country: 'ES' }),
    makeClick({ linkId: b.id, at: at('03'), device: 'bot' }),
  ], { from: '2026-12-01', to: '2026-12-03' })
}
