import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '../../components/ui'
import { tmdbCatalog } from '../../services/tmdb/client'
import { regionName, useCatalogRegion } from '../../services/tmdb/region'
import { CatalogTile } from '../search/CatalogTile'
import { LibraryEntryCard } from '../library/LibraryEntryCard'
import { useLibrary } from '../library/useLibrary'

export function HomePage() {
  const library = useLibrary()
  const region = useCatalogRegion()
  const series = useQuery({
    queryKey: ['recent-top-series', region],
    queryFn: () => tmdbCatalog.recentTopSeries(region),
    staleTime: 30 * 60 * 1000,
    retry: false
  })
  const recent = [...(library.data ?? [])]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3)
  return (
    <div className="page home-page">
      <section className="top-series" aria-labelledby="top-series-heading">
        <div className="section-heading section-heading--row">
          <div>
            <p className="welcome__greeting">Hola, Conchi</p>
            <h1 id="top-series-heading">Series recientes mejor valoradas</h1>
            <p>
              Estrenos de los últimos seis meses disponibles en{' '}
              {regionName(region)}, con al menos 30 votos en TMDB.
            </p>
          </div>
          <Link className="button button--secondary" to="/buscar">
            Explorar catálogo
          </Link>
        </div>
        {series.isPending ? (
          <Skeleton />
        ) : series.isError ? (
          <p className="catalog-notice">
            Conecta el catálogo TMDB para descubrir series recientes.
          </p>
        ) : series.data.length ? (
          <div className="catalog-grid">
            {series.data.map((media) => (
              <CatalogTile key={media.id} media={media} />
            ))}
          </div>
        ) : (
          <p className="catalog-notice">
            No hay series recientes con suficientes valoraciones.
          </p>
        )}
      </section>
      <section className="recent-section" aria-labelledby="recent-heading">
        <div className="section-heading section-heading--row">
          <div>
            <h1 id="recent-heading">Lo último en tu biblioteca</h1>
          </div>
          <Link className="button button--secondary" to="/biblioteca">
            Ver biblioteca
          </Link>
        </div>
        {recent.length ? (
          <div className="recent-list">
            {recent.map((entry) => (
              <LibraryEntryCard key={entry.key} entry={entry} />
            ))}
          </div>
        ) : (
          <div className="recent-empty">
            <p>Aquí aparecerán las últimas películas y series que añadas.</p>
            <Link className="button button--primary" to="/biblioteca">
              Añadir la primera <ArrowRight size={19} />
            </Link>
          </div>
        )}
      </section>
      <section className="home-discover">
        <div>
          <h2>¿Buscamos algo para ver?</h2>
          <p>Explora películas y series a tu ritmo.</p>
        </div>
        <Link className="button button--primary" to="/buscar">
          Buscar títulos <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </section>
      <p className="attribution">
        Información de películas y series proporcionada por TMDB. Disponibilidad
        facilitada por JustWatch; puede cambiar en cada plataforma.
      </p>
    </div>
  )
}
