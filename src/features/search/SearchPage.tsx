import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Button,
  EmptyState,
  MediaCard,
  PlatformSelector,
  SearchInput,
  Skeleton
} from '../../components/ui'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { CatalogError, tmdbCatalog } from '../../services/tmdb/client'
import type { MediaSummary, MediaType } from '../../types/media'

type TypeFilter = MediaType | 'all'

export function SearchPage() {
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query.trim())
  const [type, setType] = useState<TypeFilter>('all')
  const [platforms, setPlatforms] = useState<number[]>([])
  const [minRating, setMinRating] = useState(0)
  const [page, setPage] = useState(1)
  const enabled = debounced.length >= 2 || platforms.length > 0
  const catalog = useQuery({
    queryKey: ['catalog', debounced, type, platforms, minRating, page],
    enabled,
    refetchInterval: enabled ? 30 * 60 * 1000 : false,
    queryFn: async () => {
      const kinds: MediaType[] = type === 'all' ? ['movie', 'tv'] : [type]
      const pages = await Promise.all(
        kinds.map((kind) =>
          debounced
            ? tmdbCatalog.search(debounced, kind, page)
            : tmdbCatalog.discover(kind, page, platforms)
        )
      )
      let results = pages.flatMap((result) => result.results)
      if (debounced && platforms.length) {
        const available = await Promise.all(
          results.map(async (media) => {
            const providers = await tmdbCatalog.providers(
              media.mediaType,
              media.id
            )
            const es = providers.results.ES
            return [
              ...(es?.flatrate ?? []),
              ...(es?.rent ?? []),
              ...(es?.buy ?? [])
            ].some((provider) => platforms.includes(provider.provider_id))
          })
        )
        results = results.filter((_, index) => available[index])
      }
      return {
        results: results.filter((media) => media.voteAverage >= minRating * 2),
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
        <p className="page-intro">Encuentra una historia para hoy.</p>
      </div>
      <SearchInput
        value={query}
        onChange={(event) => updateQuery(event.target.value)}
      />
      <div className="catalog-filters">
        <label className="field-label">
          Tipo
          <select
            className="input"
            value={type}
            onChange={(event) => updateType(event.target.value as TypeFilter)}
          >
            <option value="all">Películas y series</option>
            <option value="movie">Películas</option>
            <option value="tv">Series</option>
          </select>
        </label>
        <label className="field-label">
          Valoración general
          <select
            className="input"
            value={minRating}
            onChange={(event) => updateRating(Number(event.target.value))}
          >
            <option value="0">Todas</option>
            <option value="3">3 o más</option>
            <option value="4">4 o más</option>
          </select>
        </label>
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
              <Link
                key={`${media.mediaType}:${media.id}`}
                to={`/titulo/${media.mediaType}/${media.id}`}
                aria-label={`Ver ${media.title}`}
              >
                <MediaCard media={media} />
              </Link>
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
