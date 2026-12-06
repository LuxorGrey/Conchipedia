# Arquitectura

Conchipedia es una PWA React para una sola persona. La interfaz se organiza por funciones en `src/features`. `src/components` contiene el diseño compartido; `src/app` configura rutas y TanStack Query. La app no necesita un estado global adicional.

## Catálogo externo

`src/services/tmdb/client.ts` encapsula TMDB. `api/tmdb.ts` es el proxy serverless que limita rutas y parámetros, fuerza `es-ES` y consulta proveedores para España. Vite monta la misma función en desarrollo. El token vive solo en el servidor. TanStack Query evita consultas repetidas, revalida datos antiguos y la pantalla de búsqueda ofrece actualización manual y fecha de actualización. La disponibilidad se muestra como información orientativa, no en tiempo real garantizado.

## Biblioteca personal

`src/services/storage/library.ts` utiliza IndexedDB. El registro conserva una copia mínima del título, portada, estado, puntuación, nota, opinión, plataforma, fechas y géneros, separada del catálogo para que no desaparezca cuando cambie el streaming. `src/features/library` contiene filtros y formularios. `src/features/settings/backup.ts` valida las copias JSON e importa mediante fusión por identificador y fecha de modificación. La copia del usuario es la única protección actual contra pérdida de datos al cambiar de móvil o borrar el navegador.

## Instalación y actualizaciones

`vite-plugin-pwa` genera manifest y service worker. Se precargan recursos esenciales y se cachean temporalmente imágenes de TMDB. El historial local puede consultarse sin red una vez cargada la app. El registro busca actualizaciones cada hora mientras la app está abierta y ofrece aplicarlas con un botón. No se fuerza una recarga mientras la usuaria escribe o guarda datos.

## Decisiones de alcance

- Un único perfil y sin funciones sociales.
- Altas manuales disponibles aunque falte el token de TMDB.
- Tema claro inicial; oscuro y automático opcionales.
- Sin Firebase hasta decidir el modelo de cuenta, autenticación, recuperación y reglas.
- Estadísticas anuales y recomendaciones pendientes para una fase posterior.
