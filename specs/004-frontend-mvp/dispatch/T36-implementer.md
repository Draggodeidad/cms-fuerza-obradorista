# Encargo T36 — implementer

- Feature: 004-frontend-mvp
- ID: T36 (Guía del panel)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f58fd46`
- Rama: `feat/004-t36-admin-guide`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T36`
- Documentos (solo lectura): tarjeta (abajo), `spec.md` (CA-55), `PROYECTO.md` §2.3 y lo que describe al equipo, `docs/frontend/inventario-pantallas.md` (pantallas P-xx del panel), `tasks.md` (qué tarea hizo cada pantalla), `packages/shared/src/ui-text/**` (textos reales de botones y mensajes), `specs/004-frontend-mvp/evidence/T*/` (capturas).
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `docs/guia-del-panel.md`
  - `docs/guia-del-panel/**` (capturas copiadas)
  - `scripts/frontend/check-guide.mjs` (y su prueba `scripts/frontend/check-guide.test.mjs` si la haces)
  - `specs/004-frontend-mvp/checkpoints/T36.md`
- Pruebas esperadas: `node scripts/frontend/check-guide.mjs && pnpm exec prettier --check docs/guia-del-panel.md` y, una vez al final, `pnpm lint && scripts/sdd/check.sh`.
- **Ritmo de cuota:** sin E2E ni builds (no hacen falta). Salidas filtradas. Sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T36.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T36 — Guía del panel
- **Objetivo:** que el equipo use el panel sin ayuda (PROYECTO §2.3).
- **Rama:** `feat/004-t36-admin-guide` · **Tanda:** 8 · **Tamaño:** M · **Puerto:** 5236 (`preview` 5436)
- **Depende de:** T15–T28
- **Criterios:** CA-55
- **Alcance:** `docs/guia-del-panel.md`, `docs/guia-del-panel/**`, `scripts/frontend/check-guide.mjs`.
- **Entregable:**
  - Guía de una página por tarea: entrar, 2FA, nota, embed, álbum, imágenes, redes, sitio, usuarios, bitácora y «qué hago si…». Capturas copiadas de la evidencia (JPEG).
  - `check-guide.mjs`: secciones obligatorias, imágenes existentes y sin términos vetados («slug», «media», «embed»).
- **Skills:** no aplica (sin UI).
- **Evidencia:** reutiliza la de las pantallas.
- **Verificación:** `node scripts/frontend/check-guide.mjs && pnpm exec prettier --check docs/guia-del-panel.md`.
- **Riesgos:** Capturas desactualizadas si hay `fix` posteriores: T37 las regenera.

## Instrucciones

- **Lectores:** personas del equipo sin perfil técnico, en español de México, que usan el panel desde el teléfono o la computadora. Frases cortas, pasos numerados, en segunda persona («Toca…», «Escribe…»). Usa **los textos reales** de botones, menús y mensajes tal como están en `ui-text` (en negritas); no inventes nombres de botones.
- **Sin jerga:** ni «slug», «media», «embed», «URL», «API», «2FA», «CSP», «request-id» sin explicar. Di «dirección de la página», «imágenes», «publicación de redes», «verificación en dos pasos», «código de soporte». Si el panel muestra una palabra técnica, cítala tal cual y explícala en una línea.
- **Estructura** de `docs/guia-del-panel.md`: introducción breve (qué es el panel, cómo entrar, roles admin/editor y qué puede hacer cada uno) y una sección `##` por tarea: Entrar, Verificación en dos pasos, Notas (crear, guardar, publicar, archivar, vista previa), Publicaciones de redes en una nota, Álbumes, Imágenes, Redes sociales, Datos del sitio, Usuarios, Bitácora y «Qué hago si…» (sesión vencida, contraseña temporal, aviso de conflicto al guardar, error con código de soporte, imagen demasiado grande o de formato no válido, olvidé mi contraseña). Indica qué solo puede hacer un admin.
- **Capturas:** copia de `specs/004-frontend-mvp/evidence/T*/` a `docs/guia-del-panel/` las JPEG necesarias (preferible 375 px, que es el uso principal; 1280 solo si aporta), con nombres descriptivos (`notas-editor-375.jpg`). Máximo ~25 imágenes; ningún archivo nuevo de más de 300 KB. Texto alternativo descriptivo en cada imagen. **Mira cada captura** antes de usarla: que muestre lo que dice el paso y no datos de prueba raros.
- **`check-guide.mjs`** (Node, sin dependencias): falla (rc≠0, mensaje en español) si falta alguna sección obligatoria, si una imagen referenciada no existe o no está en `docs/guia-del-panel/`, si una imagen no tiene texto alternativo, o si aparece un término vetado (`slug`, `media`, `embed`, sin distinguir mayúsculas, como **palabra completa**: «multimedia» o «intermedia» no cuentan) fuera de bloques de código. Si haces `check-guide.test.mjs` con `node --test`, cubre cada regla con un caso que falla.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T36 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T36.md"`.
