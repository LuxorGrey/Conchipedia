import { Heart, Pencil, Star, StarHalf, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PLATFORMS } from '../../constants/platforms'
import {
  mediaLength,
  tmdbCatalog,
  trailerUrl
} from '../../services/tmdb/client'
import type { LibraryEntry } from '../../types/media'
import { Badge, Button, Card } from '../../components/ui'

const STATUS_LABEL = {
  seen: 'Vista',
  watching: 'Viendo',
  watchlist: 'Pendiente'
}

export function LibraryEntryCard({
  entry,
  onEdit,
  onDelete
}: {
  entry: LibraryEntry
  onEdit?: () => void
  onDelete?: () => void
}) {
  const poster = tmdbCatalog.image(entry.media.posterPath)
  const details = useQuery({
    queryKey: ['media-details', entry.media.mediaType, entry.media.id],
    enabled: entry.media.id > 0,
    staleTime: 30 * 60 * 1000,
    retry: false,
    queryFn: () => tmdbCatalog.details(entry.media.mediaType, entry.media.id)
  })
  const trailer = trailerUrl(details.data)
  const platform = PLATFORMS.find((item) => item.id === entry.platformId)
  return (
    <Card className="library-card">
      {poster ? (
        <img
          className="library-card__poster"
          src={poster}
          alt=""
          loading="lazy"
        />
      ) : (
        <div className="library-card__poster poster-fallback">
          {entry.media.mediaType === 'movie' ? 'PELÍCULA' : 'SERIE'}
        </div>
      )}
      <div className="library-card__body">
        <div className="library-card__meta">
          <Badge>{STATUS_LABEL[entry.status]}</Badge>
          {entry.favorite && (
            <Heart size={18} fill="currentColor" aria-label="Favorita" />
          )}
          {entry.watchedWithOscar && <Badge>Visto con Oscar</Badge>}
        </div>
        <h3>{entry.media.title}</h3>
        <p className="library-card__details">
          {[
            entry.media.year,
            entry.media.mediaType === 'movie' ? 'Película' : 'Serie',
            platform?.name
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        <p className="library-card__details">
          {mediaLength(
            entry.media.mediaType,
            details.data,
            entry.runtimeMinutes,
            entry.episodeCount
          )}
        </p>
        {entry.rating && (
          <div
            className="library-card__rating"
            aria-label={`Tu puntuación: ${entry.rating.toLocaleString('es-ES')} de 5 estrellas`}
          >
            <span className="rating-stars" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) =>
                entry.rating! >= index + 1 ? (
                  <Star key={index} fill="currentColor" />
                ) : entry.rating! >= index + 0.5 ? (
                  <StarHalf key={index} fill="currentColor" />
                ) : (
                  <Star key={index} />
                )
              )}
            </span>
            <span>{entry.rating.toLocaleString('es-ES')} / 5</span>
          </div>
        )}
        {entry.notes && <p className="library-card__notes">{entry.notes}</p>}
        <div className="library-card__actions">
          {trailer && (
            <a
              className="button button--secondary"
              href={trailer}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ver tráiler de ${entry.media.title}`}
            >
              Ver tráiler ↗
            </a>
          )}
          {onEdit && (
            <Button variant="secondary" onClick={onEdit}>
              <Pencil size={17} /> Editar
            </Button>
          )}
          {entry.media.id > 0 && (
            <Link
              className="button button--quiet"
              to={`/titulo/${entry.media.mediaType}/${entry.media.id}`}
            >
              Ver ficha
            </Link>
          )}
          {onDelete && (
            <Button
              variant="quiet"
              onClick={onDelete}
              aria-label={`Eliminar ${entry.media.title}`}
            >
              <Trash2 size={17} /> Eliminar
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
