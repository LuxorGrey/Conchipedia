import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Button,
  EmptyState,
  PlatformSelector,
  SearchInput,
  Skeleton,
  StarRating
} from '../../components/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import {
  CatalogError,
  hasAvailability,
  mediaLength,
  tmdbCatalog,
  trailerUrl,
  type Provider
} from '../../services/tmdb/client'
import { regionName, useCatalogRegion } from '../../services/tmdb/region'
import type { MediaSummary, MediaType } from '../../types/media'
import { useLibrary, useSaveEntry } from '../library/useLibrary'
import { CatalogTile } from './CatalogTile'

type TypeFilter = MediaType | 'all'

function SuggestionDetails({ media }: { media: MediaSummary }) {
  const details = useQuery({
    queryKey: ['media-details', media.mediaType, media.id],
    queryFn: () => tmdbCatalog.details(media.mediaType, media.id),
    staleTime: 30 * 60 * 1000
  })
  const trailer = trailerUrl(details.data)
  return (
    <>
      <span className="suggestion__length">
        {mediaLength(media.mediaType, details.data)}
      </span>
      {trailer && (
        <a
          className="trailer-link"
          href={trailer}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ver tráiler de ${media.title}`}
        >
          Ver tráiler ↗
        </a>
      )}
    </>
  )
}

export function SearchPage() {
  const region = useCatalogRegion()
  const queryClient = useQueryClient()
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query.trim())
  const [type, setType] = useState<TypeFilter>('all')
  const [platforms, setPlatforms] = useState<number[]>([])
  const [minRating, setMinRating] = useState(0)
  const [page, setPage] = useState(1)
  const library = useLibrary()
  const save = useSaveEntry()
  const [saveError, setSaveError] = useState('')
  const enabled = debounced.length >= 2 || platforms.length > 0
  function cachedSearch(kind: MediaType, searchPage: number) {
    return queryClient.ensureQueryData({
      queryKey: ['tmdb-search', debounced, kind, searchPage],
      queryFn: () => tmdbCatalog.search(debounced, kind, searchPage),
      staleTime: 15 * 60 * 1000
    })
  }
  const suggestions = useQuery({
    queryKey: ['suggestions', debounced, type, region],
    enabled: debounced.length >= 2,
    staleTime: 15 * 60 * 1000,
    queryFn: async () => {
      const kinds: MediaType[] = type === 'all' ? ['movie', 'tv'] : [type]
      const pages = await Promise.all(
        kinds.map((kind) => cachedSearch(kind, 1))
      )
      const matches = pages.flatMap((result) => result.results)
      const checked = await Promise.all(
        matches.map(async (media) => {
          const response = await queryClient.ensureQueryData({
            queryKey: ['providers', media.mediaType, media.id],
            queryFn: () => tmdbCatalog.providers(media.mediaType, media.id),
            staleTime: 15 * 60 * 1000
          })
          return { media, providers: response.results[region] }
        })
      )
      return checked
        .filter((item) => hasAvailability(item.providers))
        .slice(0, 6)
    }
  })
  function providerNames(providers: Provider[] | undefined) {
    return [
      ...new Set((providers ?? []).map((provider) => provider.provider_name))
    ].join(', ')
  }
  async function addToLibrary(media: MediaSummary, platformId: number | null) {
    const now = new Date().toISOString()
    try {
      setSaveError('')
      const details = await queryClient
        .ensureQueryData({
          queryKey: ['media-details', media.mediaType, media.id],
          queryFn: () => tmdbCatalog.details(media.mediaType, media.id),
          staleTime: 30 * 60 * 1000
        })
        .catch(() => null)
      await save.mutateAsync({
        key: `${media.mediaType}:${media.id}`,
        media,
        status: 'watchlist',
        rating: null,
        opinion: '',
        notes: '',
        genres: details?.genres?.map((genre) => genre.name) ?? [],
        watchedAt: null,
        platformId,
        favorite: false,
        watchedWithOscar: false,
        runtimeMinutes:
          details?.runtime ?? details?.episode_run_time?.[0] ?? null,
        episodeCount: details?.number_of_episodes ?? null,
        createdAt: now,
        updatedAt: now
      })
    } catch {
      setSaveError('No se pudo añadir el título. Inténtalo otra vez.')
    }
  }
  const catalog = useQuery({
    queryKey: ['catalog', debounced, type, platforms, minRating, page, region],
    enabled,
    refetchInterval: enabled ? 30 * 60 * 1000 : false,
    queryFn: async () => {
      const kinds: MediaType[] = type === 'all' ? ['movie', 'tv'] : [type]
      const pages = await Promise.all(
        kinds.map((kind) =>
          debounced
            ? cachedSearch(kind, page)
            : tmdbCatalog.discover(kind, region, page, platforms)
        )
      )
      const results = pages.flatMap((result) => result.results)
      const available = await Promise.all(
        results.map(async (media) => {
          const response = await queryClient.ensureQueryData({
            queryKey: ['providers', media.mediaType, media.id],
            queryFn: () => tmdbCatalog.providers(media.mediaType, media.id),
            staleTime: 15 * 60 * 1000
          })
          const providers = response.results[region]
          const offerings = [
            ...(providers?.flatrate ?? []),
            ...(providers?.rent ?? []),
            ...(providers?.buy ?? [])
          ]
          return (
            hasAvailability(providers) &&
            (!platforms.length ||
              offerings.some((provider) =>
                platforms.includes(provider.provider_id)
              ))
          )
        })
      )
      return {
        results: results.filter(
          (media, index) =>
            available[index] && media.voteAverage >= minRating * 2
        ),
        hasNext: pages.some((result) => result.total_pages > page)
      }
    }
  })

  function updateQuery(value: string) {
    setQuery(value)
    setPage(1)
  }
  function updateType(value: TypeFilter) {
    setType(value)
    setPage(1)
  }
  function updatePlatforms(value: number[]) {
    setPlatforms(value)
    setPage(1)
  }
  function updateRating(value: number) {
    setMinRating(value)
    setPage(1)
  }

  return (
    <div className="page">
      <div className="search-heading">
        <h1>Buscar</h1>
        <p className="page-intro">
          Encuentra una historia disponible en {regionName(region)}.
        </p>
      </div>
      <div className="search-autocomplete">
        <SearchInput
          value={query}
          maxLength={150}
          onChange={(event) => updateQuery(event.target.value)}
          autoComplete="off"
          aria-controls="title-suggestions"
          aria-expanded={
            debounced.length >= 2 && Boolean(suggestions.data?.length)
          }
        />
        {query.trim() === debounced &&
          debounced.length >= 2 &&
          suggestions.data &&
          suggestions.data.length > 0 && (
            <div
              className="suggestions"
              id="title-suggestions"
              aria-label="Títulos sugeridos"
            >
              {suggestions.data.map(({ media, providers }) => (
                <div
                  key={`${media.mediaType}:${media.id}`}
                  className="suggestion"
                >
                  {media.posterPath ? (
                    <img
                      className="suggestion__poster"
                      src={tmdbCatalog.image(media.posterPath)!}
                      alt=""
                      loading="lazy"
                    />
                  ) : (
                    <div className="suggestion__poster poster-fallback">
                      Sin portada
                    </div>
                  )}
                  <Link
                    className="suggestion__title"
                    to={`/titulo/${media.mediaType}/${media.id}`}
                  >
                    {media.title}{' '}
                    <small>
                      {media.year ?? 'Año no disponible'} ·{' '}
                      {media.mediaType === 'movie' ? 'Película' : 'Serie'}
                    </small>
                  </Link>
                  <span className="suggestion__rating">
                    ★ {media.voteAverage.toFixed(1)} / 10
                  </span>
                  <span className="suggestion__providers">
                    {providerNames(providers?.flatrate)
                      ? `Suscripción: ${providerNames(providers?.flatrate)}`
                      : ''}
                    {providerNames(providers?.rent)
                      ? ` · Alquiler: ${providerNames(providers?.rent)}`
                      : ''}
                    {providerNames(providers?.buy)
                      ? ` · Compra: ${providerNames(providers?.buy)}`
                      : ''}
                    {!providers
                      ? `Disponibilidad en ${regionName(region)} no confirmada`
                      : ![
                            providers.flatrate,
                            providers.rent,
                            providers.buy
                          ].some((group) => group?.length)
                        ? `Sin disponibilidad registrada en ${regionName(region)}`
                        : ''}
                  </span>
                  <SuggestionDetails media={media} />
                  <button
                    type="button"
                    className="suggestion__add"
                    disabled={
                      save.isPending ||
                      library.isPending ||
                      library.data?.some(
                        (entry) =>
                          entry.key === `${media.mediaType}:${media.id}`
                      )
                    }
                    onClick={() =>
                      void addToLibrary(
                        media,
                        providers?.flatrate?.[0]?.provider_id ??
                          providers?.rent?.[0]?.provider_id ??
                          providers?.buy?.[0]?.provider_id ??
                          null
                      )
                    }
                  >
                    {library.data?.some(
                      (entry) => entry.key === `${media.mediaType}:${media.id}`
                    )
                      ? 'Añadida'
                      : 'Añadir a pendientes'}
                  </button>
                </div>
              ))}
            </div>
          )}
      </div>
      {saveError && (
        <p role="alert" className="form-error">
          {saveError}
        </p>
      )}
      <div className="catalog-filters">
        <label className="field-label">
          Tipo
          <select
            className="input"
            value={type}
            onChange={(event) => updateType(event.target.value as TypeFilter)}
          >
            <option value="all">Todos</option>
            <option value="movie">Películas</option>
            <option value="tv">Series</option>
          </select>
        </label>
        <StarRating
          value={minRating}
          onChange={updateRating}
          label="Valoración general mínima"
        />
      </div>
      <div className="search-platforms">
        <h2>Plataformas</h2>
        <PlatformSelector selected={platforms} onChange={updatePlatforms} />
      </div>
      <div className="search-results-heading">
        <h2>Resultados</h2>
        {catalog.dataUpdatedAt > 0 && (
          <span>
            Actualizado:{' '}
            {new Date(catalog.dataUpdatedAt).toLocaleString('es-ES', {
              dateStyle: 'short',
              timeStyle: 'short'
            })}
          </span>
        )}
        {enabled && (
          <Button
            variant="quiet"
            onClick={() => catalog.refetch()}
            disabled={catalog.isFetching}
          >
            Actualizar
          </Button>
        )}
      </div>
      {!enabled ? (
        <EmptyState title="¿Qué te apetece ver?">
          Escribe al menos dos letras o elige una plataforma.
        </EmptyState>
      ) : catalog.isPending ? (
        <Skeleton />
      ) : catalog.isError ? (
        <div className="empty-state" role="alert">
          <h2>
            {catalog.error instanceof CatalogError &&
            catalog.error.status === 503
              ? 'Catálogo sin conectar'
              : 'No se pudo consultar el catálogo'}
          </h2>
          <p>
            {catalog.error instanceof CatalogError
              ? catalog.error.message
              : 'Comprueba tu conexión e inténtalo otra vez.'}
          </p>
          <Link className="button button--primary" to="/biblioteca">
            Añadir un título manualmente
          </Link>
        </div>
      ) : catalog.data.results.length ? (
        <>
          <div className="catalog-grid">
            {catalog.data.results.map((media: MediaSummary) => (
              <CatalogTile
                key={`${media.mediaType}:${media.id}`}
                media={media}
              />
            ))}
          </div>
          <div className="pagination">
            <Button
              variant="secondary"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </Button>
            <span>Página {page}</span>
            <Button
              variant="secondary"
              disabled={!catalog.data.hasNext}
              onClick={() => setPage(page + 1)}
            >
              Siguiente
            </Button>
          </div>
        </>
      ) : (
        <EmptyState title="No hay resultados">
          Prueba con otro título, plataforma o valoración.
        </EmptyState>
      )}
    </div>
  )
}
