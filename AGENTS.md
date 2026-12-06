# Reglas de desarrollo

- Mantén la aplicación en español, mobile first y comprensible para una persona sin conocimientos técnicos.
- Trabaja por fases siguiendo `ROADMAP.md`; no presentes funciones futuras como si ya estuvieran disponibles.
- TypeScript estricto. Evita `any`, secretos en el cliente y datos de catálogo estáticos.
- Las llamadas de catálogo pasan por `src/services/tmdb`; el token vive únicamente en la función serverless.
- La disponibilidad se consulta para España y debe distinguir suscripción, alquiler y compra al implementar la Fase 2.
- El historial personal se guarda por separado de TMDB y debe sobrevivir a cambios de catálogo.
- Conserva los botones táctiles de al menos 44 px, etiquetas accesibles, estados vacíos y foco visible.
- Antes de entregar cambios, ejecuta `npm run build`, `npm run lint` y `npm test`.
- No añadas Firebase hasta disponer de autenticación y reglas restrictivas verificadas.
