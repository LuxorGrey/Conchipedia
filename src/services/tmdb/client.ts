import type { MediaSummary, MediaType } from '../../types/media'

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
  async discover(mediaType: MediaType, page = 1, providerIds: number[] = []) {
    const data = await request<TmdbPage>(`/discover/${mediaType}`, {
      page,
      sort_by: 'popularity.desc',
      ...(providerIds.length
        ? {
            with_watch_providers: providerIds.join('|'),
            watch_region: 'ES',
            with_watch_monetization_types: 'flatrate'
          }
        : {})
    })
    return {
      ...data,
      results: data.results.map((item) => toSummary(item, mediaType))
    }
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
    return request<
      TmdbItem & {
        runtime?: number
        episode_run_time?: number[]
        number_of_seasons?: number
        genres?: { id: number; name: string }[]
      }
    >(`/${mediaType}/${id}`)
  },
  providers(mediaType: MediaType, id: number) {
    return request<{
      results: {
        ES?: {
          link?: string
          flatrate?: Provider[]
          rent?: Provider[]
          buy?: Provider[]
        }
      }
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
