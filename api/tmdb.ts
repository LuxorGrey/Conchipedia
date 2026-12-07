import type { IncomingMessage, ServerResponse } from 'node:http'

const ALLOWED_PATH =
  /^\/(?:discover\/(?:movie|tv)|search\/(?:movie|tv)|(?:movie|tv)\/\d+(?:\/watch\/providers)?)$/
const ALLOWED_PARAMS = new Set([
  'page',
  'sort_by',
  'with_watch_providers',
  'watch_region',
  'with_watch_monetization_types',
  'query',
  'first_air_date.gte',
  'first_air_date.lte',
  'vote_count.gte',
  'append_to_response',
  'include_video_language'
])
const ALLOWED_REGIONS = new Set(['ES', 'PT', 'FR', 'GB', 'US'])

export function validCatalogRequest(path: string, params: URLSearchParams) {
  if (
    !ALLOWED_PATH.test(path) ||
    params.toString().length > 1000 ||
    params.getAll('path').length !== 1
  )
    return false
  const isDiscover = path.startsWith('/discover/')
  const isSearch = path.startsWith('/search/')
  const isDetails = /^\/(?:movie|tv)\/\d+$/.test(path)
  for (const [key, value] of params) {
    if (key === 'path') continue
    if (!ALLOWED_PARAMS.has(key) || params.getAll(key).length !== 1)
      return false
    if (
      key === 'page' &&
      (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 500)
    )
      return false
    if (
      key === 'query' &&
      (!isSearch ||
        value.length < 1 ||
        value.length > 150 ||
        [...value].some((char) => char.charCodeAt(0) < 32))
    )
      return false
    if (key === 'watch_region' && (!isDiscover || !ALLOWED_REGIONS.has(value)))
      return false
    if (
      key === 'sort_by' &&
      (!isDiscover || !['popularity.desc', 'vote_average.desc'].includes(value))
    )
      return false
    if (
      key === 'with_watch_providers' &&
      (!isDiscover || !/^\d{1,6}(?:\|\d{1,6}){0,30}$/.test(value))
    )
      return false
    if (
      key === 'with_watch_monetization_types' &&
      (!isDiscover || value !== 'flatrate|rent|buy')
    )
      return false
    if (
      (key === 'first_air_date.gte' || key === 'first_air_date.lte') &&
      (path !== '/discover/tv' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    )
      return false
    if (key === 'vote_count.gte' && (!isDiscover || !/^\d{1,5}$/.test(value)))
      return false
    if (key === 'append_to_response' && (!isDetails || value !== 'videos'))
      return false
    if (
      key === 'include_video_language' &&
      (!isDetails || value !== 'es,en,null')
    )
      return false
    if (key === 'page' && !(isDiscover || isSearch)) return false
  }
  return !isSearch || Boolean(params.get('query'))
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  if (req.method !== 'GET') {
    res.writeHead(405).end()
    return
  }
  const token = process.env.TMDB_READ_ACCESS_TOKEN
  if (!token) {
    res
      .writeHead(503, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ error: 'TMDB no está configurado' }))
    return
  }
  const input = new URL(req.url ?? '/', 'http://localhost')
  const path = input.searchParams.get('path') ?? ''
  if (!validCatalogRequest(path, input.searchParams)) {
    res.writeHead(400).end()
    return
  }
  const upstream = new URL(`https://api.themoviedb.org/3${path}`)
  upstream.searchParams.set('language', 'es-ES')
  for (const [key, value] of input.searchParams) {
    if (ALLOWED_PARAMS.has(key)) upstream.searchParams.set(key, value)
  }
  try {
    const response = await fetch(upstream, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
    })
    res
      .writeHead(response.status, {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': response.ok
          ? 'public, s-maxage=900, stale-while-revalidate=3600'
          : 'no-store'
      })
      .end(await response.text())
  } catch {
    res
      .writeHead(502, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ error: 'No se pudo consultar TMDB' }))
  }
}
