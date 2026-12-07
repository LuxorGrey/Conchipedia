import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { MediaCard } from '../../components/ui'
import { tmdbCatalog, trailerUrl } from '../../services/tmdb/client'
import type { MediaSummary } from '../../types/media'

export function CatalogTile({ media }: { media: MediaSummary }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node || !('IntersectionObserver' in window)) {
      queueMicrotask(() => setVisible(true))
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const details = useQuery({
    queryKey: ['media-details', media.mediaType, media.id],
    enabled: visible,
    staleTime: 30 * 60 * 1000,
    queryFn: () => tmdbCatalog.details(media.mediaType, media.id)
  })
  const trailer = trailerUrl(details.data)
  return (
    <div className="catalog-tile" ref={ref}>
      <Link
        to={`/titulo/${media.mediaType}/${media.id}`}
        aria-label={`Ver ${media.title}`}
      >
        <MediaCard media={media} details={details.data} />
      </Link>
      {trailer ? (
        <a
          className="trailer-link"
          href={trailer}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ver tráiler de ${media.title}`}
        >
          Ver tráiler ↗
        </a>
      ) : details.isSuccess ? (
        <span className="trailer-unavailable">Tráiler no disponible</span>
      ) : null}
    </div>
  )
}
