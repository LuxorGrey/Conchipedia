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
  if (!ALLOWED_PATH.test(path)) {
    res.writeHead(400).end()
    return
  }
  const upstream = new URL(`https://api.themoviedb.org/3${path}`)
  upstream.searchParams.set('language', 'es-ES')
  for (const [key, value] of input.searchParams) {
    if (ALLOWED_PARAMS.has(key)) upstream.searchParams.set(key, value)
  }
  if (
    upstream.searchParams.get('watch_region') &&
    !ALLOWED_REGIONS.has(upstream.searchParams.get('watch_region') ?? '')
  ) {
    res.writeHead(400).end()
    return
  }
  if (
    upstream.searchParams.has('append_to_response') &&
    (path.includes('/watch/providers') ||
      upstream.searchParams.get('append_to_response') !== 'videos')
  ) {
    res.writeHead(400).end()
    return
  }
  try {
    const response = await fetch(upstream, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
    })
    res
      .writeHead(response.status, {
        'Content-Type': 'application/json; charset=utf-8',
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
