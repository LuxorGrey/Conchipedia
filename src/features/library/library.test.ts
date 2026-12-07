import { expect, test } from 'vitest'
import { createManualEntry, filterLibrary } from './library'

test('encuentra títulos por tipo, plataforma y valoración personal', () => {
  const film = {
    ...createManualEntry('La película', 'movie'),
    platformId: 8,
    rating: 4.5
  }
  const series = {
    ...createManualEntry('La serie', 'tv'),
    platformId: 337,
    rating: 3
  }
  const results = filterLibrary([film, series], {
    query: 'película',
    status: 'all',
    mediaType: 'movie',
    platformId: 8,
    minRating: 4,
    genre: '',
    sort: 'recent'
  })
  expect(results.map((entry) => entry.media.title)).toEqual(['La película'])
})

test('filtra las películas vistas con Oscar', () => {
  const together = {
    ...createManualEntry('Juntos', 'movie'),
    watchedWithOscar: true
  }
  const alone = createManualEntry('A solas', 'movie')
  const results = filterLibrary([together, alone], {
    query: '',
    status: 'withOscar',
    mediaType: 'all',
    platformId: 'all',
    minRating: 0,
    genre: '',
    sort: 'recent'
  })
  expect(results.map((entry) => entry.media.title)).toEqual(['Juntos'])
})
