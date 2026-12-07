# Plan de desarrollo

## Base e instalación

- [x] Stack React, TypeScript, Vite, Tailwind, Query y Router.
- [x] Layout adaptable, cuatro destinos y navegación táctil.
- [x] Diseño oscuro de cine, portada personal y revisión de anchos móviles, tableta y escritorio.
- [x] PWA instalable con iconos y actualización ofrecida sin reinstalar.
- [x] Proxy para TMDB, persistencia IndexedDB y documentación.

## Catálogo y biblioteca

- [x] Búsqueda y descubrimiento de TMDB con filtros y paginación cuando se configure el token.
- [x] Ficha de película o serie y disponibilidad de España por suscripción, alquiler y compra.
- [x] Altas manuales, estados, notas, opinión, favoritas y puntuación con medias estrellas.
- [x] Marca personal «Visto con Oscar» persistida en la biblioteca y en las copias JSON.
- [x] Series recientes mejor valoradas por TMDB y últimos títulos añadidos en Inicio.
- [x] Sugerencias de búsqueda con año, valoración y disponibilidad en España; estrellas interactivas y filtros de biblioteca simplificados.
- [x] Portadas en sugerencias, tráileres y duración o capítulos en las tarjetas; catálogo filtrado por disponibilidad del país, con España por defecto.
- [x] Filtros de biblioteca por texto, tipo, plataforma, género y puntuación.
- [x] Exportación e importación JSON sin borrar títulos existentes.
- [x] Configurar el token de TMDB y validar el catálogo en el entorno local.
- [ ] Configurar el token en el hosting y validar el catálogo publicado.
- [ ] Validar en un móvil Android y un iPhone la instalación y las actualizaciones PWA.

## Próximas fases

- [ ] Sincronización entre dispositivos con autenticación y reglas restrictivas.
- [ ] Conchi Wrapped: estadísticas y presentación anual basadas solo en historial real.
- [ ] Recomendaciones personales sin servicio de IA de pago.
- [ ] Pruebas de accesibilidad y flujos completos en dispositivos reales.
- [ ] Importar el repositorio en Vercel y configurar despliegue continuo.

Consulta [docs/REVIEW.md](docs/REVIEW.md) para riesgos y mejoras priorizadas.
