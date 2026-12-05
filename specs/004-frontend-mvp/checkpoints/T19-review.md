# T19 — Checkpoint de reviewer

- Fecha: 2026-12-03 02:21 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T19 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t19-posts-list` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T19`
- Commit base: `78a3763` · Último commit: `41ac795`
- Terminal Herdr: desconocida · Sesión Codex: desconocida
- Archivos pendientes: este checkpoint, sin commit.
- Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: revisar diff, contratos y diseño; ejecutar pruebas del encargo.

## Resultado de revisión

**Veredicto: cambios.** El diff `78a3763..41ac795` y sus cuatro commits se limitan a los archivos autorizados. Se revisaron contrato, API de T14, API de posts, criterios y ADR aplicables. Filtros, acciones por rol, confirmaciones, recuperación de errores y toasts concuerdan con el código y los E2E. `publish-handoff.ts` exporta `savePublishMissing` y `takePublishMissing` con la forma de T14, elimina al leer y tolera datos corruptos o almacenamiento no disponible; T20 debe consumirlo al cargar. No se verificó todavía la integración con T20 porque esa pantalla es provisional.

### Hallazgos

1. **Bloqueante — título largo y color de enlaces** — `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/+page.svelte:260`. Reproducir con `admin-1280.jpg` y `editor-375.jpg`: el título ocupa seis líneas en escritorio y diecisiete en móvil, domina la lista y el guinda de todos los enlaces contradice DESIGN.md, que reserva ese color en el CMS a la acción principal y navegación activa. Limitar visualmente a dos o tres líneas, mantener el texto completo como nombre accesible y usar tinta con una señal de enlace y foco clara.
2. **Bloqueante — miniatura ausente invisible** — `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/+page.svelte:251`. En `admin-1280.jpg`, la nota «Conversatorio…» no tiene portada y su marcador `bg-surface-sunken` se confunde con el fondo, dejando un hueco. Usar un marcador neutro reconocible con contraste frente a la superficie y conservar el espacio reservado.
3. **Bloqueante — tarjeta móvil dentro de otra tarjeta y contenido desalineado** — `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/+page.svelte:249` y `apps/web/src/lib/components/admin/data-table/data-table.svelte:199`. En `editor-375.jpg` se ven dos bordes anidados; además `items-center` centra la miniatura verticalmente junto al título de 17 líneas. Presentar una sola superficie por tarjeta y alinear la miniatura con el inicio del título; coordinar cualquier ajuste compartido de T08 con el coordinador, pues está fuera del alcance del implementer.
4. **Sugerencia — ancho de autor y tratamiento de badges** — `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/+page.svelte:275` y `:316`. En `admin-1280.jpg`, «Cuenta admin» se parte en dos líneas pese al espacio disponible en la tabla; estado y categoría tienen tratamientos visuales dispares. Reequilibrar anchos de columnas y armonizar los badges sin perder la distinción semántica de estado. El badge de estado debe conservar los tokens de DESIGN.md.

## Pruebas

| Comando | Resultado | Hora |
|---|---|---|
| `pnpm --filter @fo/web test` | 24 archivos, 70 pruebas aprobadas | 2026-12-03 02:22 CST (America/Mexico_City) |
| `scripts/frontend/check-tokens.sh` | aprobado | 2026-12-03 02:22 CST (America/Mexico_City) |
| `FO_TASK=T19 pnpm --filter @fo/web test:e2e t19- --workers=2` | 20 aprobadas, móvil y escritorio, incluye axe | 2026-12-03 02:22 CST (America/Mexico_City) |
| `scripts/frontend/screenshots.sh T19 --check` | aprobado | 2026-12-03 02:22 CST (America/Mexico_City) |
| `ss -ltn '( sport = :5219 )'` | sin servidor escuchando | 2026-12-03 02:22 CST (America/Mexico_City) |

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | bordes, sistema, jerarquía, teclado y revisión de capturas 375/1280 | Hallazgos 1–4; no se ejecutó gate de landing por reglas del repo. |
| Impeccable | context, craft-floor, audit y critique A/B en secuencia; `detect --json` | Detector `[]`. Evaluación limitada a evidencia y código: accesibilidad 3/4, rendimiento 3/4, tema 3/4, responsive 2/4, integridad 3/4; hallazgos arriba. No se afirma una auditoría integral de dispositivos. |
| Review animations | SKILL y STANDARDS; revisión del diff | No se añadió animación propia; diálogos y menús reutilizan componentes existentes. Sin hallazgos de movimiento en el diff. |

Questions skipped: encargo no interactivo. Corregido: ninguno, rol reviewer. Descartado: recomendación de reemplazar `ease-in` de salida, porque DESIGN.md manda. Propuestas a DESIGN.md / AGENTS.md: ninguna.

## Cierre

- Estado: hecho. Bloqueo: ninguno.
- Archivos pendientes: `specs/004-frontend-mvp/checkpoints/T19-review.md` sin commit, conforme al encargo.
- Siguiente acción: coordinador reproduce hallazgos y asigna correcciones al implementer; revisar de nuevo después.

## Ronda 2

- Inicio: 2026-12-03 02:35 CST (America/Mexico_City)
- Estado: en curso · Base: `41ac795` · HEAD previsto: `6f92a56`.
- Worktree y rama verificados; revisión anterior entregada. Pruebas y capturas pendientes; bloqueo: ninguno.

- Diff y commits revisados: cambios en presentación, pruebas y evidencia del encargo; HEAD coincide. La tarjeta anidada queda para T43.
- `pnpm --filter @fo/web test`: 24 archivos y 70 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. E2E en curso.
- Siguiente acción: medir enlace y foco en navegador, guardar capturas propias y terminar E2E.

### Resultado

**Veredicto: aprobado.** Sin hallazgos para esta ronda. En `+page.svelte:247-285`, el título usa tinta y `line-clamp-2`, mantiene el texto completo como nombre accesible y atributo `title`; el marcador sin portada muestra icono y borde, la miniatura se alinea arriba, el autor conserva una línea en escritorio y la categoría se distingue del estado. Las cuatro capturas propias en `evidence/T19/review-2/` se inspeccionaron a 375 y 1280 px. El borde anidado móvil corresponde a T43, fuera de esta revisión.

El enlace conserva `min-width` y `min-height` de 44 px. En Chromium a 375 px se midieron 167 × 44 px para el título largo y 44 × 44 px tras sustituir temporalmente su texto por una letra en el DOM; el contorno de foco visible medido fue sólido de 2 px y se aprecia en las capturas de ambos anchos. El texto completo del título se obtuvo mediante el localizador por rol; el chevron está oculto al nombre accesible. La comprobación de tamaño corto es una manipulación temporal del DOM, no un cambio de código.

### Pruebas y cierre

- `pnpm --filter @fo/web test`: 24 archivos y 70 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T19 pnpm --filter @fo/web test:e2e t19- --workers=2`: 22 pruebas aprobadas en móvil y escritorio.
- `ss -ltnp '( sport = :5219 )'`: sin servidor escuchando.
- Estado: hecho; bloqueo: ninguno. Rama `feat/004-t19-posts-list`, HEAD `6f92a56`; checkpoint y capturas propias sin commit. Coordinador: `t6g`.
- Siguiente acción: coordinador revisar el veredicto e integrar según el flujo SDD.

### Skills de la ronda 2

SDD y local-dates: procedimiento de revisión, checkpoint y hora local. Se conserva la sección Skills de la ronda anterior; no se afirma una nueva auditoría integral de diseño.
