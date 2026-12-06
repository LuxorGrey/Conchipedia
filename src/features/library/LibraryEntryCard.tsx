import { Heart, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PLATFORMS } from '../../constants/platforms'
import { tmdbCatalog } from '../../services/tmdb/client'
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
        {entry.rating && (
          <p className="library-card__rating">
            ★ {entry.rating.toLocaleString('es-ES')} / 5{' '}
            <span>Tu puntuación</span>
          </p>
        )}
        {entry.notes && <p className="library-card__notes">{entry.notes}</p>}
        <div className="library-card__actions">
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
