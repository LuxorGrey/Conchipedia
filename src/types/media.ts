export type MediaType = 'movie' | 'tv'

export interface MediaSummary {
  id: number
  mediaType: MediaType
  title: string
  posterPath: string | null
  year: string | null
  overview: string
  voteAverage: number
  genreIds: number[]
}

export type LibraryStatus = 'seen' | 'watching' | 'watchlist'

export interface LibraryEntry {
  key: string
  media: MediaSummary
  status: LibraryStatus
  rating: number | null
  opinion: string
  notes: string
  genres: string[]
  watchedAt: string | null
  platformId: number | null
  favorite: boolean
  watchedWithOscar?: boolean
  runtimeMinutes: number | null
  episodeCount?: number | null
  createdAt: string
  updatedAt: string
}
