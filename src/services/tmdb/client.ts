import type { MediaSummary, MediaType } from '../../types/media'
import type { CatalogRegion } from './region'

const API_BASE = '/api/tmdb'

export class CatalogError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message)
  }
}

async function request<T>(
  path: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const search = new URLSearchParams({
    path,
    ...Object.fromEntries(
      Object.entries(params).map(([key, value]) => [key, String(value)])
    )
  })
  let response: Response
  try {
    response = await fetch(`${API_BASE}?${search.toString()}`)
  } catch {
    throw new CatalogError(
      'No se pudo conectar con el catálogo. Comprueba tu conexión.'
    )
  }
  if (!response.ok) {
    if (response.status === 503)
      throw new CatalogError('El catálogo aún no está conectado.', 503)
    if (response.status === 429)
      throw new CatalogError(
        'Hay demasiadas consultas. Inténtalo en un momento.',
        429
      )
    throw new CatalogError(
      'El catálogo no está disponible ahora mismo.',
      response.status
    )
  }
  return response.json() as Promise<T>
}

interface TmdbItem {
  id: number
  title?: string
  name?: string
  poster_path: string | null
  release_date?: string
  first_air_date?: string
  overview: string
  vote_average: number
  genre_ids?: number[]
}

interface TmdbPage {
  page: number
  total_pages: number
  results: TmdbItem[]
}

export interface TmdbDetails extends TmdbItem {
  runtime?: number
  episode_run_time?: number[]
  number_of_seasons?: number
  number_of_episodes?: number
  genres?: { id: number; name: string }[]
  videos?: {
    results: { key: string; site: string; type: string; official: boolean }[]
  }
}

export interface RegionProviders {
  link?: string
  flatrate?: Provider[]
  rent?: Provider[]
  buy?: Provider[]
}

export function hasAvailability(providers: RegionProviders | undefined) {
  return Boolean(
    providers &&
    [providers.flatrate, providers.rent, providers.buy].some(
      (group) => group?.length
    )
  )
}

export function trailerUrl(details: TmdbDetails | undefined) {
  const videos = details?.videos?.results ?? []
  const trailer =
    videos.find(
      (video) =>
        video.site === 'YouTube' && video.type === 'Trailer' && video.official
    ) ??
    videos.find((video) => video.site === 'YouTube' && video.type === 'Trailer')
  return trailer && /^[\w-]+$/.test(trailer.key)
    ? `https://www.youtube.com/watch?v=${trailer.key}`
    : null
}

export function safeExternalUrl(value: string | undefined) {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null
  } catch {
    return null
  }
}

export function mediaLength(
  mediaType: MediaType,
  details: TmdbDetails | undefined,
  runtimeMinutes?: number | null,
  episodeCount?: number | null
) {
  if (mediaType === 'tv') {
    const episodes = details?.number_of_episodes ?? episodeCount
    return episodes
      ? `${episodes} ${episodes === 1 ? 'capítulo' : 'capítulos'}`
      : 'Capítulos no indicados'
  }
  const minutes = details?.runtime ?? runtimeMinutes
  return minutes
    ? minutes < 60
      ? `${minutes} min`
      : `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`
    : 'Duración no indicada'
}

function toSummary(item: TmdbItem, mediaType: MediaType): MediaSummary {
  return {
    id: item.id,
    mediaType,
    title: item.title ?? item.name ?? 'Sin título',
    posterPath: item.poster_path,
    year: (item.release_date ?? item.first_air_date)?.slice(0, 4) || null,
    overview: item.overview,
    voteAverage: item.vote_average,
    genreIds: item.genre_ids ?? []
  }
}

export const tmdbCatalog = {
  async discover(
    mediaType: MediaType,
    region: CatalogRegion,
    page = 1,
    providerIds: number[] = []
  ) {
    const data = await request<TmdbPage>(`/discover/${mediaType}`, {
      page,
      sort_by: 'popularity.desc',
      watch_region: region,
      with_watch_monetization_types: 'flatrate|rent|buy',
      ...(providerIds.length
        ? {
            with_watch_providers: providerIds.join('|')
          }
        : {})
    })
    return {
      ...data,
      results: data.results.map((item) => toSummary(item, mediaType))
    }
  },
  async recentTopSeries(region: CatalogRegion) {
    const today = new Date()
    const since = new Date(today)
    since.setMonth(since.getMonth() - 6)
    const data = await request<TmdbPage>('/discover/tv', {
      'first_air_date.gte': since.toISOString().slice(0, 10),
      'first_air_date.lte': today.toISOString().slice(0, 10),
      'vote_count.gte': 30,
      sort_by: 'vote_average.desc',
      watch_region: region,
      with_watch_monetization_types: 'flatrate|rent|buy',
      page: 1
    })
    const checked = await Promise.all(
      data.results.map(async (item) => {
        const response = await tmdbCatalog.providers('tv', item.id)
        return { item, available: hasAvailability(response.results[region]) }
      })
    )
    return checked
      .filter(({ available }) => available)
      .slice(0, 6)
      .map(({ item }) => toSummary(item, 'tv'))
  },
  async search(query: string, mediaType: MediaType, page = 1) {
    const data = await request<TmdbPage>(`/search/${mediaType}`, {
      query,
      page
    })
    return {
      ...data,
      results: data.results.map((item) => toSummary(item, mediaType))
    }
  },
  details(mediaType: MediaType, id: number) {
    return request<TmdbDetails>(`/${mediaType}/${id}`, {
      append_to_response: 'videos',
      include_video_language: 'es,en,null'
    })
  },
  providers(mediaType: MediaType, id: number) {
    return request<{
      results: Partial<Record<CatalogRegion, RegionProviders>>
    }>(`/${mediaType}/${id}/watch/providers`)
  },
  image(path: string | null) {
    return path ? `https://image.tmdb.org/t/p/w500${path}` : null
  }
}

export interface Provider {
  provider_id: number
  provider_name: string
  logo_path: string | null
}
