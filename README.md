# Conchipedia

Conchipedia es una pequeña biblioteca personal de películas y series para Conchi. Está diseñada para instalarse desde el navegador del móvil como una app, con botones grandes, navegación sencilla y tema claro u oscuro.

## Qué funciona ahora

- **Inicio:** muestra los tres títulos añadidos más recientemente a la biblioteca. Si está vacía, invita a añadir el primero.
- **Mi biblioteca:** permite añadir, editar y eliminar películas y series, marcarlas como vistas, pendientes o en curso, elegir plataforma, añadir géneros, poner una puntuación personal de 0,5 a 5, guardar una nota o una opinión y marcarlas como favoritas. Incluye filtros por título o nota, tipo, plataforma, género y puntuación, además de ordenación.
- **Buscar:** consulta TMDB en español cuando se configura su token. Permite buscar por título o descubrir por plataforma, filtrar por tipo y valoración general y abrir la ficha de cada título. La ficha muestra la disponibilidad para España separada entre suscripción, alquiler y compra. Si TMDB no está configurado, la biblioteca manual sigue funcionando.
- **Ajustes:** tres paletas claras (Salvia, Azul tranquilo y Arena), modo oscuro o automático; exportación e importación de una copia JSON. La importación conserva los títulos existentes y actualiza duplicados solo cuando la copia es más reciente.
- **PWA:** manifest, iconos personalizados y service worker. Se puede instalar desde un navegador compatible y recibe nuevas versiones desde el hosting. La actualización se ofrece mediante un aviso para no interrumpir una operación en curso.

**Todavía no hay sincronización entre móviles ni estadísticas anuales.** Los datos personales viven en el dispositivo y pueden perderse si se borran los datos del navegador. Descarga una copia JSON periódicamente desde Ajustes.

## Desarrollo local

Requiere Node.js 22.12 o posterior y npm.

```bash
npm install
npm run dev
```

Abre la dirección que muestra Vite. El proyecto arranca sin claves: Inicio, biblioteca, ajustes y copias funcionan. Para activar el catálogo, copia `.env.example` a `.env.local` y define `TMDB_READ_ACCESS_TOKEN` con un token de lectura de TMDB. Reinicia `npm run dev`. La función local de Vite y la función serverless de Vercel usan el mismo proxy; el token nunca se incluye en el bundle del navegador. No pegues el token en el código ni uses el prefijo `VITE_`.

## Comprobaciones

```bash
npm run build
npm run lint
npm test
npm run format:check
```

## Instalar en el móvil y recibir actualizaciones

Primero publica la web en HTTPS. En Android, abre Conchipedia en Chrome y elige **Instalar aplicación** o **Añadir a pantalla de inicio**. En iPhone, ábrela en Safari, pulsa **Compartir** y elige **Añadir a pantalla de inicio**. Se instala una vez. Los cambios de código publicados por el hosting se descargan mediante el service worker; cuando hay una versión lista, la app ofrece actualizarla. El ritmo exacto de comprobación también depende del navegador y de iOS/Android.

Para desplegar en Vercel, importa este repositorio, selecciona Vite y configura `TMDB_READ_ACCESS_TOKEN` como variable de entorno del proyecto. La integración Git puede publicar cada push a `main`; importar el repositorio en Vercel y configurar esa variable siguen siendo pasos externos pendientes. Vercel sirve el frontend y `api/tmdb.ts`. No publiques el token ni configures Firebase sin autenticación y reglas de acceso restrictivas.

## Estructura

- `src/app`: proveedores y rutas.
- `src/components`: diseño reutilizable y navegación.
- `src/features`: pantallas y lógica por función.
- `src/services/tmdb`: capa de acceso al catálogo.
- `src/services/storage`: persistencia IndexedDB.
- `api/tmdb.ts`: proxy serverless que limita rutas, añade `es-ES` y protege el token.
- `public`: logo e iconos PWA.

Consulta [ARCHITECTURE.md](ARCHITECTURE.md), [ROADMAP.md](ROADMAP.md) y [docs/PRODUCT_DECISIONS.md](docs/PRODUCT_DECISIONS.md) para decisiones y próximos pasos.

## Fuente y atribución

Los datos de catálogo se obtienen de [TMDB](https://www.themoviedb.org/). La disponibilidad procede de los datos de JustWatch ofrecidos por TMDB y puede cambiar sin aviso. La sección **Créditos del catálogo** muestra el aviso de atribución de TMDB. Antes de activar el catálogo públicamente, incorpora también su [logotipo aprobado](https://www.themoviedb.org/about/logos-attribution) y revisa las condiciones vigentes de uso, atribución e imágenes de ambas fuentes.
