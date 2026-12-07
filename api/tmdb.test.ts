import { expect, test } from 'vitest'
import { validCatalogRequest } from './tmdb'

test('el proxy acepta solo rutas y parámetros necesarios', () => {
  expect(
    validCatalogRequest(
      '/search/movie',
      new URLSearchParams({
        path: '/search/movie',
        query: 'Titanic',
        page: '1'
      })
    )
  ).toBe(true)
  expect(
    validCatalogRequest(
      '/movie/1',
      new URLSearchParams({
        path: '/movie/1',
        append_to_response: 'videos',
        include_video_language: 'es,en,null'
      })
    )
  ).toBe(true)
  expect(
    validCatalogRequest(
      '/search/movie',
      new URLSearchParams({ path: '/search/movie', query: 'a'.repeat(151) })
    )
  ).toBe(false)
  expect(
    validCatalogRequest(
      '/discover/tv',
      new URLSearchParams({ path: '/discover/tv', watch_region: 'XX' })
    )
  ).toBe(false)
  expect(
    validCatalogRequest(
      '/movie/1',
      new URLSearchParams({
        path: '/movie/1',
        append_to_response: 'external_ids'
      })
    )
  ).toBe(false)
  expect(
    validCatalogRequest(
      '/https://evil.example',
      new URLSearchParams({ path: '/https://evil.example' })
    )
  ).toBe(false)
})
