import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import tmdbHandler from './api/tmdb.ts'

export default defineConfig(({ mode }) => ({
  plugins: [
    {
      name: 'tmdb-local-api',
      configureServer(server) {
        const token = loadEnv(mode, process.cwd(), '').TMDB_READ_ACCESS_TOKEN
        server.middlewares.use('/api/tmdb', (req, res) => {
          if (token) process.env.TMDB_READ_ACCESS_TOKEN = token
          void tmdbHandler(req, res)
        })
      }
    },
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'],
      manifest: {
        name: 'Conchipedia',
        short_name: 'Conchipedia',
        description: 'Tu biblioteca personal de cine y series',
        lang: 'es',
        theme_color: '#fff8ed',
        background_color: '#fff8ed',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      },
      workbox: {
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.origin === 'https://image.tmdb.org',
            handler: 'CacheFirst',
            options: {
              cacheName: 'tmdb-images',
              expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 7 }
            }
          }
        ]
      }
    })
  ],
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', css: true }
}))
