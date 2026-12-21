import type { DeviceType } from '../../../shared/types'

/** Datos ficticios para el modo demo. Empresas y medios inventados. */
export const demoClients = [
  {
    name: 'Cafés La Brújula',
    brandColor: '#8a4b2a',
    campaign: 'lanzamiento-tostado',
    headlines: [
      'Cafés La Brújula abre su primer tostadero en Valencia',
      'La Brújula apuesta por el café de comercio justo',
      'Así es el nuevo blend de temporada de La Brújula',
      'Cafés La Brújula crece un 30 % en el último año',
      'La Brújula lanza cápsulas compostables',
      'Entrevista con la fundadora de Cafés La Brújula',
    ],
  },
  {
    name: 'Nórdika Mobility',
    brandColor: '#1f6f8b',
    campaign: 'bici-electrica-2026',
    headlines: [
      'Nórdika presenta su bicicleta eléctrica plegable',
      'Nórdika Mobility llega a cinco nuevas ciudades',
      'Probamos la nueva Nórdika: autonomía de 120 km',
      'Nórdika cierra una ronda de financiación',
      'La movilidad urbana según Nórdika',
    ],
  },
  {
    name: 'Estudio Verdemar',
    brandColor: '#2f7d4f',
    campaign: 'premio-arquitectura',
    headlines: [
      'Estudio Verdemar gana un premio de arquitectura sostenible',
      'Verdemar diseña la nueva biblioteca municipal',
      'Viviendas pasivas: el método de Estudio Verdemar',
      'Estudio Verdemar rehabilita una fábrica de 1920',
    ],
  },
] as const

export const demoOutlets = [
  'Diario del Puerto',
  'Revista Innova',
  'El Observador Digital',
  'Gaceta Económica',
  'Tech Mediterráneo',
  'Crónica Local',
] as const

export const deviceWeights: readonly (readonly [DeviceType, number])[] = [
  ['mobile', 62],
  ['desktop', 31],
  ['tablet', 7],
]

export const countryWeights = [['ES', 68], ['MX', 9], ['AR', 6], ['FR', 5], ['US', 5], ['DE', 4], ['PT', 3]] as const

export const referrerWeights = [
  [undefined, 35],
  ['google.com', 25],
  ['t.co', 12],
  ['linkedin.com', 12],
  ['facebook.com', 8],
  ['news.google.com', 8],
] as const
