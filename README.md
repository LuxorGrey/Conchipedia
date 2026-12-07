# Conchipedia

Conchipedia es una pequeña biblioteca personal de películas y series para Conchi. Está diseñada primero para el móvil, con una interfaz oscura de cine, botones grandes y navegación sencilla.

## Qué funciona ahora

- **Inicio:** abre con la ilustración personal de Conchi y muestra una fila desplazable de series estrenadas en los últimos seis meses, disponibles en el país seleccionado y mejor valoradas por usuarios de TMDB (con al menos 30 votos). También muestra los tres títulos añadidos más recientemente a la biblioteca. Sin token, la sección de series muestra un aviso y la biblioteca sigue funcionando.
- **Mi biblioteca:** permite añadir, editar y eliminar películas y series, marcarlas como vistas, pendientes o en curso, elegir plataforma, añadir géneros, poner una puntuación personal de 0,5 a 5, guardar una nota o una opinión y marcarlas como favoritas o **Visto con Oscar**. Incluye filtros por título o nota, tipo, plataforma, género, puntuación y títulos vistos con Oscar, además de ordenación.
- **Buscar:** consulta TMDB en español cuando se configura su token y solo muestra resultados con ofertas de suscripción, alquiler o compra en el país elegido. Al escribir dos letras aparecen sugerencias con portada, título, año, puntuación TMDB, duración o número de capítulos y plataformas. Desde cada sugerencia se puede añadir a pendientes con un toque. Las tarjetas muestran duración o capítulos y un enlace al tráiler cuando TMDB lo proporciona. Si TMDB no está configurado, la biblioteca manual sigue funcionando.
- **Ajustes:** país del catálogo con España como valor inicial y exportación e importación de una copia JSON. La importación conserva los títulos existentes y actualiza duplicados solo cuando la copia es más reciente.
- **PWA:** manifest, iconos personalizados y service worker. Se puede instalar desde un navegador compatible y recibe nuevas versiones desde el hosting. La actualización se ofrece mediante un aviso para no interrumpir una operación en curso.

**Todavía no hay sincronización entre móviles ni estadísticas anuales.** Los datos personales viven en el dispositivo y pueden perderse si se borran los datos del navegador. Descarga una copia JSON periódicamente desde Ajustes.

## Desarrollo local

Requiere Node.js 22.12 o posterior y npm.

```bash
npm install
npm run dev
```

Abre la dirección que muestra Vite. El proyecto arranca sin claves: Inicio, biblioteca, ajustes y copias funcionan. Para activar el catálogo, copia `.env.example` a `.env.local` y define `TMDB_READ_ACCESS_TOKEN` con un token de lectura de TMDB. Reinicia `npm run dev`. La función local de Vite y la función serverless de Vercel usan el mismo proxy; el token nunca se incluye en el bundle del navegador. No pegues el token en el código ni uses el prefijo `VITE_`.

## Conectar TMDB y hacer la primera prueba completa

1. Crea una cuenta en [TMDB](https://www.themoviedb.org/) e inicia sesión. En la configuración de tu cuenta, entra en **API** y solicita acceso si aún no lo tienes. Copia el **API Read Access Token** (token de lectura), no la clave corta `api_key`.
2. En la carpeta del proyecto, copia `.env.example` como `.env.local`. Rellena `TMDB_READ_ACCESS_TOKEN=` con tu token. No añadas comillas ni el prefijo `VITE_`. `.env.local` está excluido de Git.
3. Ejecuta `npm install` si es la primera vez y después `npm run dev`. Abre la dirección local que muestra Vite. Reinicia el servidor si acabas de cambiar `.env.local`.
4. En **Inicio**, comprueba que aparecen series recientes con su puntuación TMDB. En **Buscar**, escribe dos letras de una película conocida. Comprueba que las sugerencias muestran título, año, puntuación y plataforma; si hay ofertas, se distinguen suscripción, alquiler y compra. Abre una ficha y contrasta **Dónde verla en España** con la web de la plataforma, porque la disponibilidad puede cambiar.
5. Desde la ficha, pulsa **Añadir a pendientes** y guarda. En **Mi biblioteca**, edita la entrada, marca **Vista**, elige estrellas y guarda. Prueba los filtros de género y ordenación. En **Ajustes**, exporta una copia JSON. Así verificas también el historial local, independiente de TMDB.
6. Ejecuta `npm run build`, `npm run lint` y `npm test`. Para probar en un móvil real, importa el repositorio en Vercel, añade `TMDB_READ_ACCESS_TOKEN` en **Project Settings → Environment Variables** para el entorno de despliegue y vuelve a desplegar. Usa la URL HTTPS generada; no subas `.env.local` ni compartas el token.

La única API necesaria para catálogo y disponibilidad es TMDB; la disponibilidad procede de los datos de JustWatch que TMDB devuelve. No hace falta contratar IMDb ni Firebase para esta primera prueba.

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
