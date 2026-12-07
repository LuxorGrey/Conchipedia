import { useState, type FormEvent } from 'react'
import { PLATFORMS } from '../../constants/platforms'
import type { LibraryEntry, LibraryStatus, MediaType } from '../../types/media'
import { Button, Dialog, Input, StarRating } from '../../components/ui'
import { createManualEntry } from './library'

export function EntryEditor({
  entry,
  onSave,
  onClose
}: {
  entry?: LibraryEntry
  onSave: (entry: LibraryEntry) => Promise<void>
  onClose: () => void
}) {
  const [title, setTitle] = useState(entry?.media.title ?? '')
  const [mediaType, setMediaType] = useState<MediaType>(
    entry?.media.mediaType ?? 'movie'
  )
  const [year, setYear] = useState(entry?.media.year ?? '')
  const [status, setStatus] = useState<LibraryStatus>(
    entry?.status ?? 'watchlist'
  )
  const [platformId, setPlatformId] = useState<number | null>(
    entry?.platformId ?? null
  )
  const [rating, setRating] = useState(entry?.rating ?? 0)
  const [runtimeMinutes, setRuntimeMinutes] = useState(
    entry?.runtimeMinutes?.toString() ?? ''
  )
  const [episodeCount, setEpisodeCount] = useState(
    entry?.episodeCount?.toString() ?? ''
  )
  const [watchedAt, setWatchedAt] = useState(
    entry?.watchedAt?.slice(0, 10) ?? ''
  )
  const [genres, setGenres] = useState(entry?.genres?.join(', ') ?? '')
  const [notes, setNotes] = useState(entry?.notes ?? '')
  const [opinion, setOpinion] = useState(entry?.opinion ?? '')
  const [favorite, setFavorite] = useState(entry?.favorite ?? false)
  const [watchedWithOscar, setWatchedWithOscar] = useState(
    entry?.watchedWithOscar ?? false
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) return
    const base = entry ?? createManualEntry(title, mediaType)
    const now = new Date().toISOString()
    const updated: LibraryEntry = {
      ...base,
      media: {
        ...base.media,
        title: title.trim(),
        year: year || null,
        mediaType
      },
      status,
      platformId,
      rating: rating || null,
      runtimeMinutes:
        mediaType === 'movie' && runtimeMinutes
          ? Number(runtimeMinutes)
          : base.runtimeMinutes,
      episodeCount:
        mediaType === 'tv' && episodeCount
          ? Number(episodeCount)
          : (base.episodeCount ?? null),
      watchedAt: status === 'seen' ? watchedAt || now.slice(0, 10) : null,
      genres: genres
        .split(',')
        .map((genre) => genre.trim())
        .filter(Boolean),
      notes: notes.trim(),
      opinion: opinion.trim(),
      favorite,
      watchedWithOscar,
      updatedAt: now
    }
    setSaving(true)
    setError('')
    try {
      await onSave(updated)
      onClose()
    } catch {
      setError('No se pudo guardar. Inténtalo otra vez.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      title={entry ? 'Editar título' : 'Añadir un título'}
      onClose={onClose}
    >
      <form className="entry-form" onSubmit={submit}>
        <Input
          label="Título"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={150}
        />
        <div className="form-row">
          <label className="field-label">
            Tipo
            <select
              className="input"
              value={mediaType}
              onChange={(event) =>
                setMediaType(event.target.value as MediaType)
              }
              disabled={Boolean(entry && entry.media.id > 0)}
            >
              <option value="movie">Película</option>
              <option value="tv">Serie</option>
            </select>
          </label>
          <Input
            label="Año"
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            value={year}
            onChange={(event) => setYear(event.target.value)}
            placeholder="Opcional"
          />
        </div>
        <div className="form-row">
          <label className="field-label">
            Estado
            <select
              className="input"
              value={status}
              onChange={(event) => {
                const next = event.target.value as LibraryStatus
                setStatus(next)
                if (next !== 'seen') setWatchedWithOscar(false)
              }}
            >
              <option value="watchlist">Pendiente</option>
              <option value="watching">La estoy viendo</option>
              <option value="seen">Vista</option>
            </select>
          </label>
          <label className="field-label">
            Plataforma
            <select
              className="input"
              value={platformId ?? ''}
              onChange={(event) =>
                setPlatformId(
                  event.target.value ? Number(event.target.value) : null
                )
              }
            >
              <option value="">No recuerdo / otra</option>
              {PLATFORMS.map((platform) => (
                <option key={platform.id} value={platform.id}>
                  {platform.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {mediaType === 'movie' ? (
          <Input
            label="Duración en minutos (opcional)"
            type="number"
            min="1"
            max="1000"
            inputMode="numeric"
            value={runtimeMinutes}
            onChange={(event) => setRuntimeMinutes(event.target.value)}
          />
        ) : (
          <Input
            label="Número de capítulos (opcional)"
            type="number"
            min="1"
            max="10000"
            inputMode="numeric"
            value={episodeCount}
            onChange={(event) => setEpisodeCount(event.target.value)}
          />
        )}
        {status === 'seen' && (
          <>
            <Input
              label="Fecha en que la viste"
              type="date"
              value={watchedAt}
              onChange={(event) => setWatchedAt(event.target.value)}
            />
          </>
        )}
        <StarRating
          value={rating}
          onChange={setRating}
          label="Tu puntuación (opcional)"
        />
        <Input
          label="Géneros, separados por comas"
          value={genres}
          onChange={(event) => setGenres(event.target.value)}
          placeholder="Comedia, misterio…"
        />
        <label className="field-label">
          Tu nota o descripción
          <textarea
            className="input textarea"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={1000}
            placeholder="Un detalle que quieras recordar…"
          />
        </label>
        {status === 'seen' && (
          <label className="field-label">
            Tu opinión (opcional)
            <textarea
              className="input textarea"
              value={opinion}
              onChange={(event) => setOpinion(event.target.value)}
              maxLength={1000}
              placeholder="¿Qué te pareció?"
            />
          </label>
        )}
        <label className="check-label">
          <input
            type="checkbox"
            checked={favorite}
            onChange={(event) => setFavorite(event.target.checked)}
          />{' '}
          Marcar como favorita
        </label>
        <label className="check-label">
          <input
            type="checkbox"
            checked={watchedWithOscar}
            onChange={(event) => {
              setWatchedWithOscar(event.target.checked)
              if (event.target.checked) setStatus('seen')
            }}
          />
          Visto con Oscar
        </label>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar en mi biblioteca'}
        </Button>
      </form>
    </Dialog>
  )
}
