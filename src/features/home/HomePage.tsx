import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CatalogError, tmdbCatalog } from '../../services/tmdb/client'
import { Button } from '../../components/ui'
import { regionName, useCatalogRegion } from '../../services/tmdb/region'
import { CatalogTile } from '../search/CatalogTile'
import { LibraryEntryCard } from '../library/LibraryEntryCard'
import { useLibrary } from '../library/useLibrary'
import conchiPortrait from '../../assets/Conchi.png'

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
      <section className="home-hero" aria-labelledby="home-hero-heading">
        <div className="home-hero__copy">
          <p className="home-hero__kicker">Conchipedia para Conchi</p>
          <h1 id="home-hero-heading">Tu próxima historia empieza aquí.</h1>
          <p>
            Encuentra qué ver esta noche y guarda las historias que quieras
            recordar.
          </p>
          <div className="home-hero__actions">
            <Link className="button button--primary" to="/buscar">
              Buscar qué ver
            </Link>
            <Link className="button button--secondary" to="/biblioteca">
              Mi biblioteca
            </Link>
          </div>
        </div>
        <img
          className="home-hero__portrait"
          src={conchiPortrait}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />
      </section>
      <section className="top-series" aria-labelledby="top-series-heading">
        <div className="section-heading section-heading--row">
          <div>
            <h2 id="top-series-heading">Series recientes mejor valoradas</h2>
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
          <div className="catalog-grid" aria-label="Cargando series">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="poster-skeleton" key={index} />
            ))}
          </div>
        ) : series.isError ? (
          <div className="catalog-notice" role="alert">
            <p>
              {series.error instanceof CatalogError &&
              series.error.status === 503
                ? 'Conecta el catálogo TMDB para descubrir series recientes.'
                : 'No se pudieron cargar las series. Inténtalo de nuevo.'}
            </p>
            <Button variant="secondary" onClick={() => void series.refetch()}>
              Reintentar
            </Button>
          </div>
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
            <h2 id="recent-heading">Lo último en tu biblioteca</h2>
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
      <p className="attribution">
        Información de películas y series proporcionada por TMDB. Disponibilidad
        facilitada por JustWatch; puede cambiar en cada plataforma.
      </p>
    </div>
  )
}
