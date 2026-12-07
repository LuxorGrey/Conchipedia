# Revisión de estructura y mejoras

## Hecho ahora

- La interfaz separa catálogo remoto e historial personal. La biblioteca funciona sin token ni red.
- Inicio muestra datos personales reales y una lista de series recientes valoradas por TMDB; no inventa recomendaciones ni estadísticas.
- El proxy mantiene el token fuera del navegador; la búsqueda utiliza caché y muestra errores comprensibles.
- El proxy limita rutas y parámetros, y rechaza enlaces externos que no usan HTTP o HTTPS. `npm audit --omit=dev` no encontró vulnerabilidades en las dependencias de producción durante esta revisión.
- La interfaz se revisó en anchos de 320 a 1440 px; la marca «Visto con Oscar» se guarda en el historial y en las copias JSON.
- El formulario concentra el alta y edición para evitar pantallas complejas.
- La copia JSON se valida y se fusiona con los títulos locales sin borrar los anteriores.
- El logo combina una libreta de cine y palomitas y se reutiliza como icono PWA.

## Prioridad alta antes de uso diario

1. Configurar el token de TMDB en hosting, incorporar su logotipo aprobado en Créditos del catálogo y verificar búsqueda, disponibilidad y atribución vigentes con datos reales. Sin token no puede verificarse el catálogo en vivo.
2. Instalar la PWA en el móvil de destino y comprobar actualización del service worker, safe areas, tamaño de texto y navegación táctil en ese dispositivo concreto.
3. Hacer una primera copia JSON y probar restaurarla en otro navegador. Actualmente no hay sincronización remota; borrar datos del navegador elimina la biblioteca local.
4. Conectar el repositorio a Vercel o un hosting HTTPS estable. Un push a GitHub por sí solo no publica la app.

## Siguientes mejoras razonables

- Añadir sincronización autenticada cuando se necesite cambiar de dispositivo sin mover archivos.
- Completar Conchi Wrapped con cálculos a partir de fechas y duración guardadas.
- Añadir recomendaciones simples por géneros y puntuaciones, excluyendo vistos.
- Realizar pruebas de accesibilidad y flujos completos en Android e iOS reales.

## Riesgos conocidos

- Las ofertas de streaming de TMDB/JustWatch pueden ir retrasadas respecto a cada plataforma.
- La búsqueda por plataforma y título consulta proveedores de los resultados de la página, por lo que puede tardar más que una búsqueda por título sola.
- El almacenamiento local depende del navegador/dispositivo. La copia JSON reduce el riesgo solo si se guarda fuera del dispositivo.
