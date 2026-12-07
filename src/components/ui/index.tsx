import {
  AlertCircle,
  ChevronRight,
  Film,
  Search,
  Star,
  StarHalf,
  X
} from 'lucide-react'
import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode
} from 'react'
import { PLATFORMS } from '../../constants/platforms'
import {
  mediaLength,
  tmdbCatalog,
  type TmdbDetails
} from '../../services/tmdb/client'
import type { MediaSummary } from '../../types/media'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'quiet'
}
export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button className={`button button--${variant} ${className}`} {...props} />
  )
}

export function IconButton({
  label,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`icon-button ${className}`}
      {...props}
    />
  )
}

export function Input({
  label,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  return (
    <label className="field-label" htmlFor={inputId}>
      {label}
      <input className="input" id={inputId} {...props} />
    </label>
  )
}

export function SearchInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="search-input">
      <Search size={22} aria-hidden="true" />
      <span className="sr-only">Buscar películas y series</span>
      <input
        type="search"
        placeholder="Busca una película o serie"
        {...props}
      />
    </label>
  )
}

export function Card({
  className = '',
  ...props
}: HTMLAttributes<HTMLElement>) {
  return <article className={`card ${className}`} {...props} />
}

export function MediaCard({
  media,
  details
}: {
  media: MediaSummary
  details?: TmdbDetails
}) {
  const poster = tmdbCatalog.image(media.posterPath)
  return (
    <Card className="media-card">
      {poster ? (
        <img src={poster} alt="" loading="lazy" />
      ) : (
        <div className="poster-fallback">
          <Film aria-hidden="true" />
        </div>
      )}
      <div>
        <strong>{media.title}</strong>
        <span>
          {media.year ?? 'Año no disponible'} ·{' '}
          {media.mediaType === 'movie' ? 'Película' : 'Serie'}
        </span>
        <span className="media-card__rating">
          ★ {media.voteAverage.toFixed(1)} / 10 · TMDB
        </span>
        <span>{mediaLength(media.mediaType, details)}</span>
      </div>
    </Card>
  )
}

export function PlatformBadge({ id }: { id: number }) {
  const platform = PLATFORMS.find((item) => item.id === id)
  return platform ? (
    <span
      className="platform-badge"
      style={{ '--platform-color': platform.color } as React.CSSProperties}
    >
      {platform.name}
    </span>
  ) : null
}

export function PlatformSelector({
  selected,
  onChange
}: {
  selected: number[]
  onChange: (ids: number[]) => void
}) {
  return (
    <div
      className="platform-selector"
      role="group"
      aria-label="Filtrar por plataforma"
    >
      {PLATFORMS.map((platform) => (
        <button
          key={platform.id}
          type="button"
          className={`platform-choice ${selected.includes(platform.id) ? 'is-selected' : ''}`}
          aria-pressed={selected.includes(platform.id)}
          onClick={() =>
            onChange(
              selected.includes(platform.id)
                ? selected.filter((id) => id !== platform.id)
                : [...selected, platform.id]
            )
          }
        >
          <span
            className="platform-choice__logo"
            style={{ background: platform.color }}
          >
            {platform.shortName}
          </span>
          <span>{platform.name}</span>
        </button>
      ))}
    </div>
  )
}

export function StarRating({
  value,
  onChange,
  label = 'Tu valoración'
}: {
  value: number
  onChange: (value: number) => void
  label?: string
}) {
  return (
    <div className="field-label star-rating" role="group" aria-label={label}>
      <span>{label}</span>
      <span className="star-rating__controls">
        <span className="star-rating__stars">
          {Array.from({ length: 5 }, (_, index) => (
            <button
              key={index}
              type="button"
              className="star-rating__button"
              aria-label={`${index + 1} ${index === 0 ? 'estrella' : 'estrellas'}`}
              aria-pressed={value === index + 1}
              onClick={() => onChange(index + 1)}
            >
              {value >= index + 1 ? (
                <Star fill="currentColor" />
              ) : value >= index + 0.5 ? (
                <StarHalf fill="currentColor" />
              ) : (
                <Star />
              )}
            </button>
          ))}
        </span>
        <select
          className="input star-rating__precision"
          aria-label={`Precisar ${label.toLowerCase()}`}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        >
          <option value="0">Sin puntuar</option>
          {Array.from({ length: 10 }, (_, index) => (
            <option key={index} value={(index + 1) / 2}>
              {((index + 1) / 2).toLocaleString('es-ES')} / 5
            </option>
          ))}
        </select>
      </span>
    </div>
  )
}

export function Dialog({
  open,
  title,
  children,
  onClose
}: {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (open && dialog && !dialog.open) dialog.showModal()
  }, [open])
  if (!open) return null
  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close()
      }}
    >
      <div className="dialog-heading">
        <h2>{title}</h2>
        <IconButton label="Cerrar" onClick={() => dialogRef.current?.close()}>
          <X />
        </IconButton>
      </div>
      {children}
    </dialog>
  )
}

export function Drawer({
  open,
  title,
  children,
  onClose
}: {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
}) {
  if (!open) return null
  return (
    <div className="dialog-backdrop">
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="dialog-heading">
          <h2>{title}</h2>
          <IconButton label="Cerrar" onClick={onClose}>
            <X />
          </IconButton>
        </div>
        {children}
      </aside>
    </div>
  )
}

export function Tabs({
  items,
  selected,
  onChange
}: {
  items: string[]
  selected: string
  onChange: (item: string) => void
}) {
  return (
    <div className="tabs" role="tablist">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          role="tab"
          aria-selected={selected === item}
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}
    </div>
  )
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>
}
export function Skeleton() {
  return <div className="skeleton" aria-label="Cargando" />
}
export function EmptyState({
  title,
  children
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="empty-state">
      <Film size={34} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  )
}
export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="empty-state">
      <AlertCircle size={34} aria-hidden="true" />
      <h2>Algo ha fallado</h2>
      <p>No se pudo cargar la información.</p>
      {onRetry && <Button onClick={onRetry}>Volver a intentar</Button>}
    </div>
  )
}
export function Toast({ message }: { message: string }) {
  return (
    <div className="toast" role="status">
      {message}
    </div>
  )
}
export function StatisticCard({
  label,
  value
}: {
  label: string
  value: string | number
}) {
  return (
    <Card className="statistic-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <ChevronRight size={20} aria-hidden="true" />
    </Card>
  )
}
