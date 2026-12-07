import { beforeEach, expect, test } from 'vitest'
import { getCatalogRegion, setCatalogRegion } from './region'
import {
  hasAvailability,
  mediaLength,
  trailerUrl,
  type TmdbDetails
} from './client'

beforeEach(() => localStorage.clear())

test('España es el país inicial y el cambio queda guardado', () => {
  expect(getCatalogRegion()).toBe('ES')
  setCatalogRegion('PT')
  expect(getCatalogRegion()).toBe('PT')
})

test('solo hay disponibilidad si existe una oferta en el país', () => {
  expect(hasAvailability(undefined)).toBe(false)
  expect(hasAvailability({ flatrate: [], rent: [], buy: [] })).toBe(false)
  expect(
    hasAvailability({
      rent: [
        { provider_id: 10, provider_name: 'Amazon Video', logo_path: null }
      ]
    })
  ).toBe(true)
})

test('muestra capítulos, duración y un tráiler válido', () => {
  const details = {
    number_of_episodes: 8,
    videos: {
      results: [
        { key: 'abc-123', site: 'YouTube', type: 'Trailer', official: true }
      ]
    }
  } as TmdbDetails
  expect(mediaLength('tv', details)).toBe('8 capítulos')
  expect(mediaLength('movie', undefined, 59)).toBe('59 min')
  expect(trailerUrl(details)).toBe('https://www.youtube.com/watch?v=abc-123')
})
