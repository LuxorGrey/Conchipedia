import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import {
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
  Tabs
} from '../../components/ui'
import { PLATFORMS } from '../../constants/platforms'
import type { LibraryEntry } from '../../types/media'
import { EntryEditor } from './EntryEditor'
import { filterLibrary, type LibraryFilter } from './library'
import { LibraryEntryCard } from './LibraryEntryCard'
import { useLibrary, useRemoveEntry, useSaveEntry } from './useLibrary'

const sections = [
  'Todas',
  'Vistas',
  'Pendientes',
  'Viendo',
  'Favoritas',
  'Con Oscar'
] as const
const statusBySection: Record<
  (typeof sections)[number],
  LibraryFilter['status']
> = {
  Todas: 'all',
  Vistas: 'seen',
  Pendientes: 'watchlist',
  Viendo: 'watching',
  Favoritas: 'favorite',
  'Con Oscar': 'withOscar'
}

export function LibraryPage() {
  const library = useLibrary()
  const save = useSaveEntry()
  const remove = useRemoveEntry()
  const [selected, setSelected] = useState<(typeof sections)[number]>('Todas')
  const [editing, setEditing] = useState<LibraryEntry | 'new' | null>(null)
  const [filter, setFilter] = useState<Omit<LibraryFilter, 'status'>>({
    query: '',
    mediaType: 'all',
    platformId: 'all',
    minRating: 0,
    genre: '',
    sort: 'recent'
  })
  const results = useMemo(
    () =>
      filterLibrary(library.data ?? [], {
        ...filter,
        status: statusBySection[selected]
      }),
    [library.data, filter, selected]
  )
  const genres = useMemo(
    () =>
      [
        ...new Set((library.data ?? []).flatMap((entry) => entry.genres ?? []))
      ].sort((a, b) => a.localeCompare(b, 'es')),
    [library.data]
  )
  return (
    <div className="page narrow-page">
      <div className="page-title-row">
        <div>
          <h1>Mi biblioteca</h1>
          <p className="page-intro">Tus películas y series, siempre a mano.</p>
        </div>
        <Button onClick={() => setEditing('new')}>
          <Plus size={19} /> Añadir
        </Button>
      </div>
      <Tabs
        items={[...sections]}
        selected={selected}
        onChange={(item) => setSelected(item as (typeof sections)[number])}
      />
      <div className="library-filters" aria-label="Filtrar biblioteca">
        <label className="field-label">
          Buscar
          <input
            className="input"
            type="search"
            value={filter.query}
            onChange={(event) =>
              setFilter({ ...filter, query: event.target.value })
            }
            placeholder="Título o nota"
          />
        </label>
        <label className="field-label">
          Tipo
          <select
            className="input"
            value={filter.mediaType}
            onChange={(event) =>
              setFilter({
                ...filter,
                mediaType: event.target.value as LibraryFilter['mediaType']
              })
            }
          >
            <option value="all">Todos</option>
            <option value="movie">Películas</option>
            <option value="tv">Series</option>
          </select>
        </label>
        <label className="field-label">
          Plataforma
          <select
            className="input"
            value={filter.platformId}
            onChange={(event) =>
              setFilter({
                ...filter,
                platformId:
                  event.target.value === 'all'
                    ? 'all'
                    : Number(event.target.value)
              })
            }
          >
            <option value="all">Todas</option>
            {PLATFORMS.map((platform) => (
              <option key={platform.id} value={platform.id}>
                {platform.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field-label">
          Tu puntuación
          <select
            className="input"
            value={filter.minRating}
            onChange={(event) =>
              setFilter({ ...filter, minRating: Number(event.target.value) })
            }
          >
            <option value="0">Todas</option>
            <option value="3">3 o más</option>
            <option value="4">4 o más</option>
            <option value="4.5">4,5 o más</option>
          </select>
        </label>
        <label className="field-label">
          Género
          <select
            className="input"
            value={filter.genre}
            onChange={(event) =>
              setFilter({ ...filter, genre: event.target.value })
            }
          >
            <option value="">Todos los géneros</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </label>
        <div
          className="field-label sort-filter"
          role="group"
          aria-label="Ordenar biblioteca"
        >
          <span>Ordenar</span>
          <div className="sort-filter__choices">
            {(
              [
                ['recent', 'Recientes'],
                ['rating', 'Mejor puntuadas'],
                ['title', 'A–Z']
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={filter.sort === value ? 'is-selected' : ''}
                aria-pressed={filter.sort === value}
                onClick={() => setFilter({ ...filter, sort: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {library.isPending ? (
        <Skeleton />
      ) : library.isError ? (
        <ErrorState onRetry={() => library.refetch()} />
      ) : results.length ? (
        <div className="library-list">
          {results.map((entry) => (
            <LibraryEntryCard
              key={entry.key}
              entry={entry}
              onEdit={() => setEditing(entry)}
              onDelete={() => {
                if (
                  window.confirm(
                    `¿Eliminar «${entry.media.title}» de tu biblioteca?`
                  )
                )
                  remove.mutate(entry.key)
              }}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            library.data.length
              ? 'No hay resultados'
              : 'Tu biblioteca está esperando'
          }
        >
          {library.data.length
            ? 'Prueba con otros filtros.'
            : 'Añade tu primera película o serie para empezar.'}
        </EmptyState>
      )}
      {editing && (
        <EntryEditor
          entry={editing === 'new' ? undefined : editing}
          onSave={(entry) => save.mutateAsync(entry)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
