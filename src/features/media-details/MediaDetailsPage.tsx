import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { Button, EmptyState, Skeleton } from '../../components/ui'
import {
  mediaLength,
  safeExternalUrl,
  tmdbCatalog,
  trailerUrl,
  type Provider
} from '../../services/tmdb/client'
import { regionName, useCatalogRegion } from '../../services/tmdb/region'
import type { LibraryEntry, MediaType } from '../../types/media'
import { EntryEditor } from '../library/EntryEditor'
import { useLibrary, useSaveEntry } from '../library/useLibrary'

function ProviderGroup({
  title,
  providers
}: {
  title: string
  providers?: Provider[]
}) {
  if (!providers?.length) return null
  return (
    <div className="provider-group">
      <h3>{title}</h3>
      <div>
        {providers.map((provider) => (
          <span className="provider-chip" key={provider.provider_id}>
            {provider.logo_path && (
              <img
                src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                alt=""
              />
            )}
            {provider.provider_name}
          </span>
        ))}
      </div>
    </div>
  )
}

export function MediaDetailsPage() {
  const region = useCatalogRegion()
  const { mediaType, id } = useParams()
  const valid =
    (mediaType === 'movie' || mediaType === 'tv') &&
    Number.isInteger(Number(id)) &&
    Number(id) > 0
  const kind = mediaType as MediaType
  const mediaId = Number(id)
  const details = useQuery({
    queryKey: ['details', kind, mediaId, region],
    enabled: valid,
    queryFn: async () => {
      const [item, providers] = await Promise.all([
        tmdbCatalog.details(kind, mediaId),
        tmdbCatalog.providers(kind, mediaId)
      ])
      return { item, providers: providers.results[region] }
    },
    staleTime: 30 * 60 * 1000,
    refetchInterval: 30 * 60 * 1000
  })
  const library = useLibrary()
  const save = useSaveEntry()
  const existing = library.data?.find(
    (entry) => entry.key === `${kind}:${mediaId}`
  )
  const [editing, setEditing] = useState<LibraryEntry | null>(null)

  if (!valid)
    return (
      <div className="page">
        <EmptyState title="Ficha no encontrada">
          Comprueba el enlace e inténtalo otra vez.
        </EmptyState>
      </div>
    )
  if (details.isPending)
    return (
      <div className="page">
        <Skeleton />
      </div>
    )
  if (details.isError)
    return (
      <div className="page">
        <EmptyState title="No se pudo cargar la ficha">
          Vuelve a buscar el título dentro de un momento.
        </EmptyState>
      </div>
    )
  const { item, providers } = details.data
  const title = item.title ?? item.name ?? 'Sin título'
  const summary = {
    id: mediaId,
    mediaType: kind,
    title,
    posterPath: item.poster_path,
    year: (item.release_date ?? item.first_air_date)?.slice(0, 4) || null,
    overview: item.overview,
    voteAverage: item.vote_average,
    genreIds: item.genres?.map((genre) => genre.id) ?? []
  }
  const base: LibraryEntry = existing ?? {
    key: `${kind}:${mediaId}`,
    media: summary,
    status: 'watchlist',
    rating: null,
    opinion: '',
    notes: '',
    genres: item.genres?.map((genre) => genre.name) ?? [],
    watchedAt: null,
    platformId: null,
    favorite: false,
    watchedWithOscar: false,
    runtimeMinutes: item.runtime ?? item.episode_run_time?.[0] ?? null,
    episodeCount: item.number_of_episodes ?? null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
  return (
    <div className="page details-page">
      <Link className="back-link" to="/buscar">
        ← Volver a buscar
      </Link>
      <div className="details-layout">
        <div>
          {summary.posterPath ? (
            <img
              className="details-poster"
              src={tmdbCatalog.image(summary.posterPath)!}
              alt=""
            />
          ) : (
            <div className="details-poster poster-fallback">Sin portada</div>
          )}
        </div>
        <div>
          <p className="welcome__greeting">
            {kind === 'movie' ? 'Película' : 'Serie'}{' '}
            {summary.year && `· ${summary.year}`}
          </p>
          <h1>{title}</h1>
          <p className="details-meta">
            {item.genres?.map((genre) => genre.name).join(' · ')}
            {' · '}
            {mediaLength(kind, item)}
            {kind === 'tv' && item.number_of_seasons
              ? ` · ${item.number_of_seasons} temporadas`
              : ''}
          </p>
          <p className="details-rating">
            ★ {item.vote_average.toFixed(1)} / 10{' '}
            <span>Valoración general de TMDB</span>
          </p>
          <p>{item.overview || 'No hay sinopsis disponible en español.'}</p>
          {trailerUrl(item) ? (
            <a
              className="button button--secondary"
              href={trailerUrl(item)!}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver tráiler ↗
            </a>
          ) : (
            <p className="trailer-unavailable">Tráiler no disponible</p>
          )}
          <div className="details-actions">
            <Button
              onClick={() =>
                setEditing({
                  ...base,
                  status: 'seen',
                  watchedAt:
                    base.watchedAt ?? new Date().toISOString().slice(0, 10)
                })
              }
            >
              Marcar como vista y puntuar
            </Button>
            <Button variant="secondary" onClick={() => setEditing(base)}>
              {existing ? 'Editar mis datos' : 'Añadir a pendientes'}
            </Button>
          </div>
          <section className="availability">
            <h2>Dónde verla en {regionName(region)}</h2>
            {providers ? (
              <>
                <ProviderGroup
                  title="Incluida en suscripción"
                  providers={providers.flatrate}
                />
                <ProviderGroup title="Alquiler" providers={providers.rent} />
                <ProviderGroup title="Compra" providers={providers.buy} />
                {![providers.flatrate, providers.rent, providers.buy].some(
                  (group) => group?.length
                ) && (
                  <p>No aparece disponible en las plataformas consultadas.</p>
                )}
                {safeExternalUrl(providers.link) && (
                  <a
                    className="back-link"
                    href={safeExternalUrl(providers.link)!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Comprobar disponibilidad actual ↗
                  </a>
                )}
              </>
            ) : (
              <p>
                No hay información de disponibilidad para {regionName(region)}.
              </p>
            )}
            <p className="availability-note">
              Datos facilitados por TMDB y JustWatch. La disponibilidad puede
              cambiar.
            </p>
          </section>
        </div>
      </div>
      {editing && (
        <EntryEditor
          key={`${editing.key}:${editing.status}`}
          entry={editing}
          onSave={(entry) => save.mutateAsync(entry)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
