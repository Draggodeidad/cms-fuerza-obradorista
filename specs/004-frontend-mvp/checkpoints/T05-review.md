# T05 — Checkpoint de reviewer

- Fecha: 2026-12-02 00:38 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Tarea: T05
- Rol: reviewer
- Estado: en-curso
- Rama: `feat/004-t05-admin-shell`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T05`
- Commit base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298`
- Último commit: `5d6d4d696aa70cfb5e0c565d5e6d884eee223a0a`
- Terminal coordinador: `t6g` · Sesión Codex: desconocida

## Avance
- [x] Encargo, instrucciones y rama verificadas. Concord reporta coincidencias de directorio con checkpoints de otras tareas, sin archivos compartidos.
- [ ] Revisar contrato, diseño y pruebas.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
- Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer documentos y diff; ejecutar las pruebas del encargo.

### Avance de revisión
- Vitest: 17 archivos y 39 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado.
- El diff de T03 conserva la comprobación específica de que el layout de sesión no se invalida.
- Concord: coincidencias limitadas al directorio de checkpoints, sin conflicto de archivos.

## Hallazgos

### Bloqueante 1 — La vista previa no aplica los gates de sesión

- Archivo: `apps/web/src/routes/admin/(session)/(sin-marco)/notas/[id]/vista-previa/+page.svelte:1`.
- Reproducción: iniciar sesión como `editor-temporal` o como `admin-sin-2fa` y abrir directamente `/admin/notas/1/vista-previa`. La ruta está fuera de `(gated)` y no tiene `+page.server.ts` que compruebe `step`, por lo que muestra «Vista previa» en lugar de redirigir al paso requerido. El plan, §Sesión y gates, exige que P-05 llame al mismo helper. La página actual es provisional y no expone datos de nota, pero deja una ruta del panel accesible durante el gate y establece una base incorrecta para la implementación posterior.
- Corrección: aplicar en esta ruta la misma decisión de sesión antes de mostrarla y añadir pruebas para contraseña temporal y 2FA pendiente, sin sustituir la autorización de la API.

### Bloqueante 2 — Las migas identifican una página distinta como actual

- Archivo: `apps/web/src/routes/admin/(session)/(panel)/+layout.svelte:130`.
- Reproducción: entrar en `/admin/notas/nueva` o `/admin/notas/123`; las migas muestran «Inicio / Notas» y marcan «Notas» con `aria-current="page"`, aunque el título es «Nueva nota» o «Editar nota». Además, «Notas» no permite volver al listado. Lo mismo ocurre con `/admin/galeria/123`. Esto comunica una ubicación falsa a usuarios visuales y de lectores de pantalla, y deja incompleta la navegación por migas exigida en el encargo.
- Corrección: construir migas por ruta, con enlaces a los antecesores y la etiqueta de la página real como único `aria-current="page"`; cubrir las rutas anidadas.

## Alcance y comprobaciones

- `git log` y `git diff 673a93b..HEAD`: el cambio de `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte` está fuera de la lista explícita del encargo de implementación; ajusta espaciado y objetivo táctil del contenido de demostración. Corresponde al coordinador decidir si acepta esa desviación. Las rutas bajo `(sin-marco)/**` sí están autorizadas.
- T03 conserva la comprobación del tercer dígito de invalidación correspondiente al layout de sesión; ambas variantes pasaron.
- `error-prueba` devuelve 404 fuera de desarrollo; el catálogo tiene guardia de desarrollo previa. Verificación por lectura de código, no se ejecutó una prueba adicional de producción.
- Capturas existentes de los estados requeridos y ambos tamaños: `scripts/frontend/screenshots.sh T05 --check` pasó. Se inspeccionó un montaje de admin, editor, hoja móvil, gate, sin permiso y error; no se inspeccionó cada imagen individualmente.
- Puerto 5205: sin proceso escuchando al terminar las pruebas.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento o comando | Resultado |
|-------|-------------------------|-----------|
| Taste Skill | Bordes, sistema, textos, teclado y objetivos; lectura de capturas y código | Sistema coherente en estados inspeccionados; migas incorrectas en rutas anidadas. |
| Impeccable | `context`, craft-floor, modo operate, auditoría y crítica A/B en secuencia; `detect --json` en componentes del shell | Detector `[]`; accesibilidad 2/4, rendimiento 3/4, tema 3/4, responsive 3/4, integridad 2/4. Los puntajes reflejan revisión parcial de las superficies y las pruebas ejecutadas; gate y migas requieren corrección. |
| Emil Kowalski | `review-animations` y `STANDARDS.md`: hoja, foco, Escape, scroll y movimiento reducido por revisión de código/pruebas | Hoja devuelve foco y restaura scroll en la prueba; sin nueva propuesta de movimiento. |

- Corregido: ninguno; rol de revisión sin editar código.
- Descartado: cambios de identidad y animación extra, incompatibles con `DESIGN.md` y las reglas del repositorio.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Pruebas finales

| Comando | Resultado |
|---------|-----------|
| `pnpm --filter @fo/web test` | 17 archivos, 39 pruebas aprobadas. |
| `scripts/frontend/check-tokens.sh` | Aprobado. |
| `FO_TASK=T05 pnpm --filter @fo/web test:e2e t05- t03-` | 56 pruebas aprobadas, incluye axe y CSP. |
| `scripts/frontend/screenshots.sh T05 --check` | Aprobado. |

## Veredicto

**cambios** — resolver los dos bloqueantes y volver a verificar los casos descritos.

## Estado final

- Fecha: 2026-12-02 00:39 CST (America/Mexico_City)
- Estado: hecho; revisión completada con cambios solicitados.
- Archivos pendientes: este checkpoint, sin commit por instrucción del encargo.
- Bloqueo del reviewer: ninguno.
- Siguiente acción: coordinador verifica los hallazgos y devuelve los cambios al implementer.
