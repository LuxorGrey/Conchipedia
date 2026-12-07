import { useSyncExternalStore } from 'react'

export const REGIONS = [
  { code: 'ES', name: 'España' },
  { code: 'PT', name: 'Portugal' },
  { code: 'FR', name: 'Francia' },
  { code: 'GB', name: 'Reino Unido' },
  { code: 'US', name: 'Estados Unidos' }
] as const

export type CatalogRegion = (typeof REGIONS)[number]['code']
const STORAGE_KEY = 'conchipedia-catalog-region'
const CHANGE_EVENT = 'conchipedia-region-change'

export function getCatalogRegion(): CatalogRegion {
  const saved = localStorage.getItem(STORAGE_KEY)
  return REGIONS.find((region) => region.code === saved)?.code ?? 'ES'
}

export function setCatalogRegion(region: CatalogRegion) {
  localStorage.setItem(STORAGE_KEY, region)
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function useCatalogRegion(): CatalogRegion {
  return useSyncExternalStore(
    subscribe,
    getCatalogRegion,
    (): CatalogRegion => 'ES'
  )
}

export function regionName(region: CatalogRegion) {
  return REGIONS.find((item) => item.code === region)?.name ?? 'España'
}
