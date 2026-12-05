# Encargo T37 — cambios de la revisión (ronda 4)

- Feature: 004-frontend-mvp · ID: T37 · Rol: implementer
- Rama: `feat/004-t37-hardening` · HEAD esperado: `dc3f4e7`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T37`
- Revisión: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/checkpoints/T37-review.md` (copia del coordinador; el archivo sin commit de tu worktree es el mismo: **no lo incluyas en tus commits**).
- Coordinador: terminal `t6g`

El coordinador verificó los hallazgos. Corrige **1, 2 y 3**; el 4 queda como límite declarado (ya lo está).

1. **`t37-inp.e2e.ts`:** `every` sobre una lista vacía aprueba sin medir. Demuestra que la interacción ocurrió con una señal independiente: en Chromium, `performance.interactionCount` debe crecer tras la acción (o, si no está disponible, falla explícitamente). Con eso, una lista vacía de entradas significa «por debajo de 16 ms» y no «no se observó». Quita la espera fija de 300 ms si puedes esperar a la condición.
2. **`t37-seo.e2e.ts`:** compara valores, no presencia. Por ruta: `og:title` y `<title>` coherentes con el H1 o el título esperado de la semilla; `description` y `og:description` iguales entre sí; `og:image` absoluta y que responda 200 donde exista; `twitter:card` con un valor válido (`summary` o `summary_large_image`); JSON-LD parseado con el `@type` esperado (p. ej. `NewsArticle` en la nota con `headline` igual al título, `url` canónica e `image`; el tipo que corresponda en portada, listados y álbum, según lo que emita `lib/seo`). No inventes requisitos: si la app emite algo distinto de lo que exige CA-50 en `spec.md`, **es defecto** y va a «Defectos para el coordinador».
3. **`docs/frontend/evidencia.md`:** cada fila CA-43…CA-57 con el comando, el resultado y la hora **tal como constan** en la sección Pruebas de tu checkpoint. Si una fila junta varias ejecuciones, enuméralas por separado con su hora. CA-56 con hora. Actualiza CA-48 y CA-50 tras los puntos 1 y 2, y CA-53 a «aprobado» con `pnpm audit --prod --audit-level high` (T53 ya está integrada en la raíz; en tu rama aún no, así que anota «corregido en T53, se confirma en la validación integrada»).

Verificación: `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-inp t37-seo --workers=3`, `pnpm lint`, `pnpm typecheck`. Sin suite completa ni Lighthouse. Salidas filtradas. Commits acotados, sin push ni `Co-authored-by`. Al terminar: `hc send t6g "T37 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T37.md"`.
