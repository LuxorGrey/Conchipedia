import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { AppProviders } from './app/providers/AppProviders'
import { AppRouter } from './app/router/AppRouter'
import './styles/index.css'

document.documentElement.dataset.theme =
  localStorage.getItem('conchipedia-theme') ?? 'light'
document.documentElement.dataset.palette =
  localStorage.getItem('conchipedia-palette') ?? 'sage'

const updateSW = registerSW({
  onRegisteredSW(_url, registration) {
    if (registration)
      window.setInterval(
        () => {
          void registration.update()
        },
        60 * 60 * 1000
      )
  },
  onNeedRefresh() {
    const updateButton = document.createElement('button')
    updateButton.className = 'update-toast'
    updateButton.textContent = 'Hay una nueva versión. Toca para actualizar.'
    updateButton.addEventListener('click', () => updateSW(true))
    document.body.append(updateButton)
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <AppRouter />
    </AppProviders>
  </StrictMode>
)
