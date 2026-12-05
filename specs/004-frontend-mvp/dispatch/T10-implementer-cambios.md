# Encargo T10 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T10
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298`
- Rama: `feat/004-t10-uploader`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T10`
- Alcance: el de `dispatch/T10-implementer.md` (misma lista). No toques `T10-review.md` (léelo; al guardarlo se perdió el código entre comillas invertidas, abajo está la versión completa).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T10.md` (añade; cabecera al día)
- Coordinador: terminal `t6g`

Partes de `3cedd30`. Antes de editar relee `apps/web/AGENTS.md`, `DESIGN.md` y las fichas P-04, P-07, P-08 y P-10. Tres bloques con commit, sin parar entre ellos; avisa solo al final.

**Bloque 1 · contrato para las pantallas** (componente en `lib/components/admin/media/`, documentado en su cabecera)
1. Modo de una sola imagen (P-04, P-10): el selector y el soltar aceptan una; si llegan varias, se usa la primera y se avisa. Modo múltiple para P-07 y P-08.
2. Eventos tipados: por archivo (`MediaItem` validado con el esquema compartido, si existe; si no, con un esquema Zod en el componente) y **fin de lote** con subidas, errores y cancelaciones, para que P-07 asocie los `id`. Un 401 sale como `session-expired` hacia el consumidor (A-07: el formulario abre `SessionExpiredDialog`), sin perder el mensaje por archivo.
3. Nombre del archivo: se envía el nombre original con la extensión del formato comprimido (`asamblea.jpg` → `asamblea.webp`), saneado y acotado; nunca `imagen.webp`. P-08 busca y confirma por ese nombre.
4. Tras un 201, un fallo del callback del consumidor no se presenta como error de subida ni ofrece reintento (crearía un duplicado).

**Bloque 2 · compresión y memoria**
5. JPEG de respaldo: compón sobre un fondo blanco (token `surface` o `#fff`, según `DESIGN.md`) antes de codificar; prueba los píxeles de un PNG transparente.
6. Vista previa con la miniatura comprimida mediante URL de objeto, revocada al quitar, reintentar y desmontar; no guardes `ImageData` por entrada. Prueba con un lote de 30.
7. El E2E de compresión no importa el módulo fuente desde la página (en T03 eso recargó Vite): exponlo por la sección de `/dev/ui` o pruébalo con Vitest en jsdom/canvas si basta.

**Bloque 3 · interfaz**
8. Progreso con `ui/progress` y tokens, porcentaje legible y `aria-valuetext`; hoy el `<progress>` nativo se ve gris y vacío.
9. La zona de soltar cambia al arrastrar encima (borde y fondo del sistema), dice qué formatos y tamaño máximo acepta, y no reacciona a arrastres que no son archivos.
10. Capturas: una imagen y lote, arrastrando encima, subiendo con progreso visible, 401, fin de lote. Míralas todas.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T10 pnpm --filter @fo/web test:e2e t10- && scripts/frontend/screenshots.sh T10 && scripts/frontend/screenshots.sh T10 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T10.md && pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Commits en español sin `Co-authored-by`; árbol limpio salvo `T10-review.md`; puerto 5210 cerrado. «Bloqueado» solo por un archivo fuera de alcance, red o permiso. Aviso: `hc send t6g "T10 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T10.md"`.
