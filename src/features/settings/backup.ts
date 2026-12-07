import type { LibraryEntry } from '../../types/media'

export function createBackup(entries: LibraryEntry[]) {
  return JSON.stringify(
    {
      app: 'Conchipedia',
      version: 1,
      exportedAt: new Date().toISOString(),
      entries
    },
    null,
    2
  )
}

export function parseBackup(text: string): LibraryEntry[] {
  const parsed: unknown = JSON.parse(text)
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !('app' in parsed) ||
    parsed.app !== 'Conchipedia' ||
    !('version' in parsed) ||
    parsed.version !== 1 ||
    !('entries' in parsed) ||
    !Array.isArray(parsed.entries)
  )
    throw new Error('El archivo no es una copia válida de Conchipedia.')
  const entries = parsed.entries as unknown[]
  if (entries.length > 10000 || !entries.every(isLibraryEntry))
    throw new Error('La copia contiene títulos no válidos.')
  return entries
}

function isLibraryEntry(value: unknown): value is LibraryEntry {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  const media = item.media
  if (!media || typeof media !== 'object') return false
  const m = media as Record<string, unknown>
  return (
    typeof item.key === 'string' &&
    item.key.length < 200 &&
    typeof m.id === 'number' &&
    Number.isSafeInteger(m.id) &&
    (m.mediaType === 'movie' || m.mediaType === 'tv') &&
    typeof m.title === 'string' &&
    m.title.length > 0 &&
    m.title.length <= 150 &&
    (m.posterPath === null ||
      (typeof m.posterPath === 'string' && m.posterPath.length < 300)) &&
    (m.year === null || (typeof m.year === 'string' && m.year.length <= 4)) &&
    typeof m.overview === 'string' &&
    m.overview.length <= 5000 &&
    typeof m.voteAverage === 'number' &&
    Number.isFinite(m.voteAverage) &&
    m.voteAverage >= 0 &&
    m.voteAverage <= 10 &&
    Array.isArray(m.genreIds) &&
    m.genreIds.every((id: unknown) => typeof id === 'number') &&
    ['seen', 'watching', 'watchlist'].includes(String(item.status)) &&
    typeof item.createdAt === 'string' &&
    typeof item.updatedAt === 'string' &&
    (item.rating === null ||
      (typeof item.rating === 'number' &&
        item.rating >= 0.5 &&
        item.rating <= 5)) &&
    typeof item.opinion === 'string' &&
    item.opinion.length <= 1000 &&
    typeof item.notes === 'string' &&
    item.notes.length <= 1000 &&
    Array.isArray(item.genres) &&
    item.genres.length <= 30 &&
    item.genres.every(
      (genre: unknown) => typeof genre === 'string' && genre.length <= 100
    ) &&
    (item.watchedAt === null || typeof item.watchedAt === 'string') &&
    (item.platformId === null || typeof item.platformId === 'number') &&
    typeof item.favorite === 'boolean' &&
    (item.watchedWithOscar === undefined ||
      typeof item.watchedWithOscar === 'boolean') &&
    (item.runtimeMinutes === null ||
      (typeof item.runtimeMinutes === 'number' &&
        Number.isSafeInteger(item.runtimeMinutes) &&
        item.runtimeMinutes >= 0 &&
        item.runtimeMinutes <= 1000)) &&
    (item.episodeCount === undefined ||
      item.episodeCount === null ||
      (typeof item.episodeCount === 'number' &&
        Number.isSafeInteger(item.episodeCount) &&
        item.episodeCount > 0))
  )
}

export function mergeBackup(
  current: LibraryEntry[],
  imported: LibraryEntry[]
): LibraryEntry[] {
  const byKey = new Map(current.map((entry) => [entry.key, entry]))
  for (const entry of imported) {
    const previous = byKey.get(entry.key)
    if (!previous || entry.updatedAt > previous.updatedAt)
      byKey.set(entry.key, entry)
  }
  return [...byKey.values()]
}
