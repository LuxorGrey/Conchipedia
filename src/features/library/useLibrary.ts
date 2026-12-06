import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { libraryStorage } from '../../services/storage/library'
import type { LibraryEntry } from '../../types/media'

export const LIBRARY_KEY = ['library'] as const

export function useLibrary() {
  return useQuery({
    queryKey: LIBRARY_KEY,
    queryFn: libraryStorage.all,
    staleTime: Infinity
  })
}

export function useSaveEntry() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (entry: LibraryEntry) => libraryStorage.put(entry),
    onSuccess: () => client.invalidateQueries({ queryKey: LIBRARY_KEY })
  })
}

export function useRemoveEntry() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (key: string) => libraryStorage.remove(key),
    onSuccess: () => client.invalidateQueries({ queryKey: LIBRARY_KEY })
  })
}
