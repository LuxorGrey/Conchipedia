import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { LibraryEntryCard } from '../library/LibraryEntryCard'
import { useLibrary } from '../library/useLibrary'

export function HomePage() {
  const library = useLibrary()
  const recent = [...(library.data ?? [])]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3)
  return (
    <div className="page home-page">
      <section className="recent-section" aria-labelledby="recent-heading">
        <div className="section-heading section-heading--row">
          <div>
            <p className="welcome__greeting">Hola, Conchi</p>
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
