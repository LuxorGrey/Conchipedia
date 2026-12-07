import type { LibraryEntry, LibraryStatus, MediaType } from '../../types/media'

export type LibraryFilter = {
  query: string
  status: LibraryStatus | 'all' | 'favorite' | 'withOscar'
  mediaType: MediaType | 'all'
  platformId: number | 'all'
  minRating: number
  genre: string
  sort: 'recent' | 'rating' | 'title'
}

export function filterLibrary(
  entries: LibraryEntry[],
  filter: LibraryFilter
): LibraryEntry[] {
  const query = filter.query.trim().toLocaleLowerCase('es')
  const genre = filter.genre.trim().toLocaleLowerCase('es')
  return entries
    .filter((entry) => {
      const statusMatch =
        filter.status === 'all' ||
        (filter.status === 'favorite'
          ? entry.favorite
          : filter.status === 'withOscar'
            ? entry.watchedWithOscar === true
            : entry.status === filter.status)
      return (
        statusMatch &&
        (filter.mediaType === 'all' ||
          entry.media.mediaType === filter.mediaType) &&
        (filter.platformId === 'all' ||
          entry.platformId === filter.platformId) &&
        (filter.minRating === 0 || (entry.rating ?? 0) >= filter.minRating) &&
        (!genre ||
          entry.genres?.some((item) =>
            item.toLocaleLowerCase('es').includes(genre)
          )) &&
        (!query ||
          [entry.media.title, entry.notes, entry.opinion, entry.media.overview]
            .join(' ')
            .toLocaleLowerCase('es')
            .includes(query))
      )
    })
    .sort((a, b) => {
      if (filter.sort === 'rating') return (b.rating ?? -1) - (a.rating ?? -1)
      if (filter.sort === 'title')
        return a.media.title.localeCompare(b.media.title, 'es')
      return b.createdAt.localeCompare(a.createdAt)
    })
}

export function createManualEntry(
  title: string,
  mediaType: MediaType
): LibraryEntry {
  const now = new Date().toISOString()
  const id = -(Date.now() * 1000 + Math.floor(Math.random() * 1000))
  return {
    key: `${mediaType}:${id}`,
    media: {
      id,
      mediaType,
      title: title.trim(),
      posterPath: null,
      year: null,
      overview: '',
      voteAverage: 0,
      genreIds: []
    },
    status: 'watchlist',
    rating: null,
    opinion: '',
    notes: '',
    genres: [],
    watchedAt: null,
    platformId: null,
    favorite: false,
    watchedWithOscar: false,
    runtimeMinutes: null,
    episodeCount: null,
    createdAt: now,
    updatedAt: now
  }
}
