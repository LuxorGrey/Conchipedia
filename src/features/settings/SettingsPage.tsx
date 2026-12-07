import { useState } from 'react'
import { Button, Card } from '../../components/ui'
import { libraryStorage } from '../../services/storage/library'
import { useLibrary, LIBRARY_KEY } from '../library/useLibrary'
import { useQueryClient } from '@tanstack/react-query'
import { createBackup, mergeBackup, parseBackup } from './backup'
import {
  REGIONS,
  setCatalogRegion,
  useCatalogRegion,
  type CatalogRegion
} from '../../services/tmdb/region'

export function SettingsPage() {
  const library = useLibrary()
  const client = useQueryClient()
  const [backupMessage, setBackupMessage] = useState('')
  const region = useCatalogRegion()
  function exportBackup() {
    const blob = new Blob([createBackup(library.data ?? [])], {
      type: 'application/json'
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `conchipedia-copia-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setBackupMessage('Copia de seguridad descargada.')
  }
  async function importBackup(file: File | undefined) {
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      setBackupMessage('El archivo es demasiado grande.')
      return
    }
    try {
      const imported = parseBackup(await file.text())
      const current = await libraryStorage.all()
      const merged = mergeBackup(current, imported)
      await libraryStorage.replaceAll(merged)
      await client.invalidateQueries({ queryKey: LIBRARY_KEY })
      setBackupMessage(
        `Copia importada: ${imported.length} títulos revisados. Tus títulos anteriores se conservan.`
      )
    } catch (error) {
      setBackupMessage(
        error instanceof Error ? error.message : 'No se pudo importar la copia.'
      )
    }
  }
  return (
    <div className="page narrow-page">
      <h1>Ajustes</h1>
      <p className="page-intro">
        Elige el país del catálogo y guarda una copia de tu biblioteca.
      </p>
      <Card className="settings-card catalog-region-card">
        <h2>País del catálogo</h2>
        <p>
          Por defecto mostramos títulos que se pueden ver en España. Cambia el
          país solo si quieres consultar otro catálogo.
        </p>
        <label className="field-label">
          País para plataformas y disponibilidad
          <select
            className="input"
            value={region}
            onChange={(event) =>
              setCatalogRegion(event.target.value as CatalogRegion)
            }
          >
            {REGIONS.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </Card>
      <Card className="settings-card backup-card">
        <h2>Copia de seguridad</h2>
        <p>
          Guarda tus títulos en un archivo. Podrás recuperarlos si cambias de
          móvil.
        </p>
        <div className="settings-options">
          <Button onClick={exportBackup} disabled={library.isPending}>
            Descargar copia
          </Button>
          <label className="button button--secondary file-button">
            Importar copia
            <input
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                void importBackup(event.target.files?.[0])
                event.target.value = ''
              }}
            />
          </label>
        </div>
        {backupMessage && (
          <p className="backup-message" role="status">
            {backupMessage}
          </p>
        )}
      </Card>
      <p className="settings-note">
        Tus datos se guardan en este dispositivo. Haz una copia de vez en
        cuando: borrar los datos del navegador también puede borrar tu
        biblioteca. La sincronización entre móviles llegará más adelante.
      </p>
      <section className="settings-credits" aria-labelledby="credits-title">
        <h2 id="credits-title">Créditos del catálogo</h2>
        <p>
          Información de películas y series proporcionada por{' '}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
          >
            TMDB
          </a>
          . La disponibilidad por país procede de sus datos de JustWatch y puede
          variar.
        </p>
        <p lang="en">
          This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </p>
      </section>
    </div>
  )
}
