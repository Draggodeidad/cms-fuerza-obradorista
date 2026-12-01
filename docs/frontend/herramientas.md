# Herramientas de frontend

Ejecuta los comandos desde la raíz del worktree o usa rutas absolutas. Usa `T00` para la raíz de integración o el identificador de tarea `TNN`: el servidor usa `5200 + NN` y preview `5400 + NN`.

1. `scripts/frontend/dev-env.sh T02` crea las variables locales con permisos 0600, aplica migraciones y siembra datos mediante la API. Es repetible y debe ejecutarse antes de iniciar el servidor. `--reset` elimina los datos locales de ese worktree y los vuelve a crear.
2. `scripts/frontend/dev.sh T02` inicia Vite en el puerto estricto correspondiente; deténlo con Ctrl+C. Las cuentas locales están en `apps/web/.wrangler/demo-accounts.json`. No compartas ese archivo ni `.dev.vars` o `e2e/.auth/`.
3. `pnpm --filter @fo/web test:e2e t02` inicia el servidor para la tarea, prepara sesiones y ejecuta los proyectos de escritorio y móvil. Los fixtures de `e2e/fixtures` ofrecen axe, Turnstile, interceptación de errores por código, CSP e IP por worker.
4. `scripts/frontend/screenshots.sh T02` produce JPEG en `specs/004-frontend-mvp/evidence/T02/`; `--check` comprueba los nombres declarados mediante comentarios `// screenshot: nombre` en `e2e/shots/t02.shots.ts`, para 375 y 1280 px.
5. `scripts/frontend/lighthouse.sh T02 / /notas` siembra, construye y ejecuta tres mediciones móviles por ruta en preview; guarda medianas en la carpeta de evidencia y falla si alguna categoría está por debajo de 90, LCP llega a 2.5 s o CLS a 0.1. Omite `is-crawlable` por el `noindex` deliberado del MVP.
6. Tras `pnpm build`, `node scripts/frontend/bundle-budget.mjs` inspecciona el manifiesto y los módulos iniciales de cada ruta pública. Las rutas sin interacción tienen límite cero y los detalles interactivos 60 KiB gzip; también busca dependencias prohibidas.
7. `scripts/frontend/check-tokens.sh` comprueba las reglas de tokens. `pnpm --filter @fo/web test -- format media` ejecuta las pruebas unitarias de utilidades.

Chromium se instala con `pnpm --filter @fo/web exec playwright install chromium`. El inicio de sesión requiere acceso a `siteverify` de Cloudflare, incluso con claves de prueba. Para los proyectos Playwright usa `FO_TASK=TNN` si no hay un filtro `tNN` en el comando; sin identificador se usa `T00`.
