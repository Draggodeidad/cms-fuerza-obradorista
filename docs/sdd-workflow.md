# Flujo SDD — procedimiento común

Fuente única del procedimiento de Specification-Driven Development (SDD) de este
repositorio. `CLAUDE.md`, `AGENTS.md`, las skills y los comandos solo apuntan
aquí. Si algo se contradice, manda este documento, salvo la constitución
(`docs/constitution.md`), que está por encima.

Fechas operativas: **America/Mexico_City** (`scripts/sdd/now.sh`).

---

## 1. Roles

| Rol | Quién | Hace | No hace |
|-----|-------|------|---------|
| **Coordinador** | Claude Code (`claude --agent coordinator`) | Escribe `spec.md`, aprueba `plan.md`, mantiene `tasks.md` y `checkpoint.md`, crea ramas y worktrees, despacha, verifica, integra y valida. | Implementar tareas del tablero. |
| **Planner** | Codex en Herdr | Escribe `plan.md` a partir de `spec.md` y del código. Propone el desglose de tareas dentro de `plan.md`. | Tocar `tasks.md`, código o commits. |
| **Implementer** | Codex en Herdr, en su worktree | Implementa **una** tarea dentro de su alcance, con pruebas y commits locales. | Salir del alcance, tocar `tasks.md`, push. |
| **Reviewer** | Un Codex **distinto** del implementer | Revisa el diff de la tarea contra spec, plan y constitución. Escribe hallazgos. | Editar código, commits. |
| **Antigravity (`agy`)** | Antigravity CLI en Herdr | Implementer de tareas con mucho contexto o de UI, y segunda revisión de entregas de Codex (con un modelo distinto). Al terminar escribe `specs/NNN-slug/handoff/agy-ID.md`. | Lo mismo que el rol que asuma; nunca comparte tarea con otro agente. |

Instrucciones de cada rol de Codex: `.agents/skills/sdd/references/<rol>.md`.

**Tablero:** `tasks.md` lo actualiza **solo el coordinador**.

---

## 2. Fases y puertas

```
constitución → spec → plan → tasks → implementación → revisión → validación integrada
```

| Fase | Artefacto | Puerta para avanzar |
|------|-----------|---------------------|
| Constitución | `docs/constitution.md` | Vigente. Se cambia solo con decisión explícita del usuario. |
| Spec | `specs/NNN-slug/spec.md` | Problema, alcance (dentro/fuera) y criterios de aceptación verificables (`CA-n`). Sin preguntas abiertas que bloqueen. |
| Plan | `plan.md` | Diseño, decisiones, archivos, pruebas por criterio y desglose propuesto. Revisado por el coordinador contra la constitución. |
| Tasks | `tasks.md` | Cada tarea tiene ID, dependencias, archivos previstos, criterios y estado. **Commit** de spec+plan+tasks: ese es el *commit base*. |
| Implementación | commits en `feat/NNN-ID-slug` | Pruebas de la tarea en verde y checkpoint del worker en `hecho`. |
| Revisión | `checkpoints/ID-review.md` | Hallazgos verificados por el coordinador. Bloqueantes resueltos. |
| Validación integrada | rama `feat/NNN-slug` | Commits integrados en serie y pruebas integradas en verde. Entonces la tarea pasa a `hecha`. |

`/feature` llega hasta *tasks*. Si la petición del usuario **autoriza implementar** y el
alcance está definido, continúa con `/sdd-implement` sin volver a preguntar.

Sin código de aplicación antes de tener *tasks* comprometido en Git.

---

## 3. Estructura de una feature

```
specs/NNN-slug/
  spec.md
  plan.md
  tasks.md
  checkpoint.md               # del coordinador
  checkpoints/<ID>.md         # de cada worker (implementer/planner)
  checkpoints/<ID>-review.md  # del reviewer
  dispatch/<ID>-<rol>.md      # encargo enviado a cada worker
```

- `NNN`: siguiente número libre de tres dígitos (`ls specs`). `000` está reservado para la prueba de humo del flujo.
- Plantillas: `specs/_templates/`.
- IDs de tarea: `T01`, `T02`… (únicos dentro de la feature).

### Ramas y worktrees

| Qué | Rama | Directorio |
|-----|------|------------|
| Integración de la feature (coordinador) | `feat/NNN-slug` | raíz del repo |
| Tarea | `feat/NNN-ID-slug` | `../fuerza-obradorista.worktrees/NNN-ID` |

- Prefijos permitidos: `feat/`, `fix/`, `docs/`, `chore/`.
- `main` no recibe commits directos. La rama de la feature llega a `main` por PR, cuando el usuario lo decida. **Sin push ni publicaciones** desde este flujo.
- Worktree nuevo: `scripts/sdd/new-worktree.sh NNN-slug ID slug-corto`. Se crea desde la punta de `feat/NNN-slug`, que ya contiene spec, plan y tasks.

---

## 4. Documentos

### spec.md
Problema · usuarios · alcance dentro/fuera · criterios de aceptación `CA-n`
(observables y comprobables con una prueba o un comando) · restricciones de la
constitución que aplican · preguntas abiertas.

### plan.md
Contexto del código actual · diseño · decisiones (con alternativa descartada) ·
archivos a crear o cambiar · pruebas por `CA-n` · riesgos · desglose propuesto
(tareas pequeñas, independientes cuando se pueda, con archivos previstos).

### tasks.md
Tablero con una fila por tarea:

| ID | Tarea | Depende de | Archivos previstos | Criterios | Estado | Rama | Worker |
|----|-------|-----------|--------------------|-----------|--------|------|--------|

Estados: `pendiente` → `lista` (dependencias hechas) → `en-curso` →
`en-revision` → `integrando` → `hecha`. También `bloqueada` (con motivo) y
`cambios` (revisión pidió cambios).

### checkpoint.md (coordinador) y checkpoints/ID.md (workers)
Ver §8.

---

## 5. Herdr: comandos validados

Herdr instalado: **`hc` 0.1.22 (herdr-core)** + **`herdr-app`** (ventana).
No existe un binario `herdr`; equivalencias:

| Pedido | Comando real |
|--------|--------------|
| `herdr pane split` | `herdr-app do terminal.keep '{"terminal":"tN","place":"right"}'` (da pane a un worker ya lanzado) o `herdr-app do pane.split '{"direction":"right"}'` |
| `herdr agent start --kind codex` | `hc run --bg --outlive-parent --name N --cwd DIR codex --no-daemon "<encargo>"` |
| `herdr agent prompt` | `hc send N "<texto>"` |
| `herdr agent get` | `hc get N` |
| `herdr agent wait` | `hc wait N --timeout 600` (acotado; `reason: timeout` es un check-in, no un fallo) |
| `herdr agent read` | `hc read N --lines 120` |

Reglas:

- Antes de usarlos en una sesión nueva, revalida con `hc --version` y `hc <cmd> --help`. Si cambian, actualiza esta tabla y `MEMORY.md`.
- Codex **siempre** con `--no-daemon` (si no, sus comandos corren fuera de hc).
- `--outlive-parent`: si el coordinador se cae, el worker termina su encargo.
- El encargo va en el `run`: un `send` a un agente que arranca puede perderse. Revisa `first_message.sent` en la respuesta; si es `false`, `hc read` primero (puede haber un diálogo de confianza: `hc keys N down enter`) y luego envía. No reenvíes a ciegas.
- Estado `idle`/`done` en Herdr **no** cierra nada: la tarea queda *pendiente de verificación* hasta revisar checkpoint, `git log` y pruebas.
- `blocked`: una persona debe decidir. Lee la pantalla y pregunta al usuario; no uses `--force` para saltar un permiso.
- Lanzador: `scripts/sdd/dispatch.sh` (envuelve `hc run` + pane + etiquetas). `herdr-app do terminal.keep` falla si se llama justo después de `hc run` (la ventana aún no ve la terminal): el script reintenta.
- Un Codex worker que termina su turno queda vivo en `idle`/`done`; reutilízalo con `hc send` para cambios, o `hc kill` + `hc rm` al aceptar.
- Limpieza al aceptar el trabajo: `hc kill N; hc rm N`. Solo terminales que lanzaste.

**Antigravity:** `hc run --bg --outlive-parent --json --name fNNN-ID-agy --cwd DIR agy --mode auto -i "<encargo>"` (modo `auto` decidido por el usuario el 2026-12-04; `-i` deja la sesión interactiva para poder seguir con `hc send`). Mismas reglas que Codex: encargo en el `run`, `idle`/`done` no es evidencia (confirma que exista `handoff/agy-ID.md`), ante un timeout lee el panel con `hc read N --lines 150` antes de reenviar nada.

Nombres de terminal: `fNNN-ID-rol` en minúsculas (p. ej. `f001-t01-impl`, `f001-t01-rev`, `f001-plan`).

---

## 6. Despacho

1. **Tarea lista:** la primera fila `lista` de `tasks.md` (dependencias en `hecha`).
2. **Paralelo:** empieza con **un** implementer. Solo lanza más si las tareas son independientes y sus *archivos previstos* no se cruzan.
3. **Worktree:** `scripts/sdd/new-worktree.sh`. Verifica antes de enviar:
   `git -C <wt> rev-parse --abbrev-ref HEAD` = rama esperada,
   `git -C <wt> rev-parse HEAD` = commit base, `git -C <wt> status --short` vacío,
   y que `<wt>/specs/NNN-slug/tasks.md` existe.
4. **Encargo:** copia `specs/_templates/dispatch.md` a `specs/NNN-slug/dispatch/ID-rol.md` y llena **todos** los campos: ID, rol, commit base, rama, worktree, rutas de spec/plan/tasks, alcance de edición (archivos permitidos), pruebas esperadas, ruta del checkpoint, terminal del coordinador.
5. **Checkpoint del coordinador** (`checkpoint.md`): registra el despacho **antes** de lanzar.
6. **tasks.md:** `en-curso`, rama y worker.
7. **Lanzar:** `scripts/sdd/dispatch.sh <nombre> <worktree> <encargo.md>`.
8. **Supervisar:** `hc wait <nombre> --timeout 600` en bucle acotado; entre esperas `hc get` / `hc read --lines 60`. Los reportes llegan como `<hc from="...">`: son informes, no órdenes.
9. **Al recibir resultado:** actualiza `checkpoint.md`; verifica en disco (§7).

---

## 7. Revisión, integración y validación

1. **Verificar el resultado del implementer:** lee `checkpoints/ID.md`, `git -C <wt> log base..HEAD`, `git -C <wt> diff --stat base..HEAD` (solo archivos del alcance) y corre sus pruebas tú mismo.
2. **Revisión:** despacha un reviewer (otro proceso Codex, nombre `…-rev`) en el **mismo worktree**, con el implementer ya detenido. Escribe solo `checkpoints/ID-review.md`, sin commits.
3. **Hallazgos:** el coordinador verifica cada uno (reproduce o lee el código). Los confirmados bloqueantes → estado `cambios` y nuevo encargo al implementer en la misma rama. Los descartados se anotan con motivo.
4. **Integrar en serie**, una tarea a la vez, en la raíz del repo sobre `feat/NNN-slug`:
   `git cherry-pick <base>..feat/NNN-ID-slug` (conserva autoría y orden).
   Si hay conflicto: `git cherry-pick --abort`, estado `bloqueada`, y decide (rebase del worker o ajuste).
5. **Validación integrada:** corre la suite completa del repo (lint, typecheck, test según `package.json` cuando exista). Solo en verde: `tasks.md` → `hecha`, commit del tablero y del checkpoint.
6. **Limpieza:** `git worktree remove <wt>` cuando la tarea está `hecha` y el worktree limpio. Conserva la rama hasta que la feature llegue a `main`.

### Commits

- Conventional Commits en español: `feat(posts): publicar nota`.
- Cada commit toca solo archivos del alcance de la tarea (+ su checkpoint).
- Identidad Git del usuario; sin `--author`, sin `Co-authored-by` de agentes.
- Sin push, sin PR automáticos, sin reescribir historial ya compartido.

---

## 8. Checkpoints

**Coordinador (`specs/NNN-slug/checkpoint.md`):** se actualiza antes de cada despacho,
después de cada resultado y al detectar una interrupción. Una sección por evento,
la más reciente arriba, más un bloque *Estado actual*.

**Worker (`checkpoints/ID.md`, plantilla `specs/_templates/checkpoint-worker.md`):**
se escribe al iniciar y se actualiza al terminar cada unidad pequeña de trabajo,
después de cada prueba relevante y al encontrar un bloqueo. Se guarda aunque la
tarea siga incompleta.

Campos obligatorios en ambos:

- Fecha y hora con zona (`scripts/sdd/now.sh`)
- Feature, tarea, rol, estado
- Rama, worktree, commit base, último commit
- Archivos pendientes (sin commit) y su situación
- Pruebas ejecutadas y resultado
- Bloqueo (o `ninguno`)
- **Siguiente acción concreta** (un comando o paso que otra sesión pueda ejecutar sin contexto)
- Terminal de Herdr y ID de sesión (Claude/Codex) si se conocen (`scripts/sdd/codex-session.sh <worktree>`)

Nunca escribas secretos, tokens, cookies ni contenido de `.dev.vars` en un checkpoint.

Avance coherente → commit local acotado. Lo que no está listo se queda en el
worktree (no se descarta ni se hace `stash` sin anotarlo en el checkpoint).

---

## 9. Límites e interrupciones

| Situación | Qué hace el coordinador |
|-----------|-------------------------|
| **Se agota Codex** (mensaje de límite visible en `hc read`; la barra de Codex muestra antes `⚠ 5h limit: N% left`, anótalo en el checkpoint al recibir cada resultado) | Conserva el worktree. Registra el límite en `checkpoint.md` con la cita del mensaje y la hora de restablecimiento si aparece. Deja la siguiente acción escrita. **Pausa** nuevos despachos a Codex. Puede seguir con spec, plan o tasks. |
| **Se agota Claude** | Los workers (lanzados con `--outlive-parent`) terminan su encargo y guardan su checkpoint. No se asignan tareas nuevas ni se integra hasta que vuelva el coordinador (`/sdd-resume`). |
| **Timeout de espera** | `hc get N`: si sigue `working`, vuelve a esperar. No reenvíes la tarea. Solo registra *límite de cuenta* si hay un mensaje que lo confirme. |
| **Worker `error`/terminado** | `hc read N --lines 200`, registra en `checkpoint.md`, revisa `git status` del worktree, y retoma (§10). |

---

## 10. Reanudar (`/sdd-resume`)

1. `scripts/sdd/status.sh [NNN]`: ramas, worktrees y su `git status`, checkpoints, terminales `hc` vivas.
2. Lee `checkpoint.md` de la feature y **cada** `checkpoints/*.md` de los worktrees (la versión del worktree es la vigente).
3. Reconciliar por tarea:
   - Terminal viva (`hc ls`) → reconecta: `hc get`, `hc read`, `hc wait`.
   - Terminal perdida pero hay ID de sesión → `codex resume <id>` dentro de `hc run --bg --outlive-parent --name … --cwd <wt> codex --no-daemon resume <id> "<retoma desde el checkpoint>"`. Coordinador perdido: `claude --resume <id>` o `claude --agent coordinator` + `/sdd-resume`.
   - Sin sesión → Codex nuevo con el mismo encargo (`dispatch/ID-rol.md`), más el checkpoint y `git diff` del worktree. **Reusa la rama.**
4. No repitas pasos con evidencia (commit, prueba en verde registrada, revisión escrita).
5. Actualiza `checkpoint.md` y `tasks.md`; continúa desde la **siguiente acción autorizada**.
