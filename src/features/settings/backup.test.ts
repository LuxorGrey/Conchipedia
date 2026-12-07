import { expect, test } from 'vitest'
import { createManualEntry } from '../library/library'
import { createBackup, mergeBackup, parseBackup } from './backup'

test('la copia conserva notas y valoraciones y no borra títulos existentes', () => {
  const first = {
    ...createManualEntry('Una película', 'movie'),
    notes: 'Con mamá',
    rating: 4.5,
    watchedWithOscar: true
  }
  const second = createManualEntry('Otra serie', 'tv')
  const restored = parseBackup(createBackup([first]))
  expect(restored[0].notes).toBe('Con mamá')
  expect(restored[0].watchedWithOscar).toBe(true)
  expect(mergeBackup([second], restored)).toHaveLength(2)
})

test('rechaza un archivo ajeno', () => {
  expect(() => parseBackup('{"entries":[]}')).toThrow('copia válida')
})
