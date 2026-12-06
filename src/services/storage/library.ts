import { openDB } from 'idb'
import type { LibraryEntry } from '../../types/media'

const DB_NAME = 'conchipedia'
const STORE = 'library'

function database() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE, { keyPath: 'key' })
    }
  })
}

export const libraryStorage = {
  async all(): Promise<LibraryEntry[]> {
    return (await database()).getAll(STORE)
  },
  async get(key: string): Promise<LibraryEntry | undefined> {
    return (await database()).get(STORE, key)
  },
  async put(entry: LibraryEntry): Promise<void> {
    await (await database()).put(STORE, entry)
  },
  async remove(key: string): Promise<void> {
    await (await database()).delete(STORE, key)
  },
  async replaceAll(entries: LibraryEntry[]): Promise<void> {
    const db = await database()
    const transaction = db.transaction(STORE, 'readwrite')
    await transaction.store.clear()
    for (const entry of entries) await transaction.store.put(entry)
    await transaction.done
  }
}
