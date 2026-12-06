import { ArrowRight, Clapperboard, Heart, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui'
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
      <section className="welcome">
        <div className="welcome__text">
          <h2>Tu rincón de cine y series.</h2>
          <p>
            Un lugar sencillo para descubrir qué ver y recordar tus favoritas.
          </p>
          <Link className="button button--primary" to="/buscar">
            Buscar algo para ver <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
        <div className="welcome__art" aria-hidden="true">
          <div className="film-strip">
            <span />
            <span />
            <span />
          </div>
          <div className="welcome__ticket">
            <Clapperboard size={56} strokeWidth={1.4} />
            <span>Una historia para cada día</span>
          </div>
        </div>
      </section>
      <section className="home-section">
        <div className="section-heading">
          <h2>Todo en un lugar</h2>
          <p>Preparamos tu biblioteca personal.</p>
        </div>
        <div className="feature-grid">
          <Card className="feature-card">
            <span className="feature-icon">
              <Sparkles size={26} />
            </span>
            <h3>Descubre</h3>
            <p>
              Películas y series de tus plataformas, con información en español.
            </p>
          </Card>
          <Card className="feature-card">
            <span className="feature-icon">
              <Heart size={26} />
            </span>
            <h3>Recuerda</h3>
            <p>Guarda lo que has visto, tus pendientes y tus favoritas.</p>
          </Card>
        </div>
      </section>
      <p className="attribution">
        Información de películas y series proporcionada por TMDB. Disponibilidad
        facilitada por JustWatch; puede cambiar en cada plataforma.
      </p>
    </div>
  )
}
