# Encargo T23 — implementer (spike, no se integra)

- Feature: 001-api-mvp
- ID: T23
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `c748a4e`
- Rama: `feat/001-t23-frontend-spike`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T23`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md` (**CA-21**), `specs/001-api-mvp/plan.md` §Seguimiento 2026-11-28 → **T23: spike frontend aislado (CA-21)**, `specs/001-api-mvp/tasks.md` (tarjeta **T23**), `docs/constitution.md`, `docs/adr/0031-*.md`, `apps/web/**`, `packages/shared/src/schemas/social.ts`
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T23):
  - `apps/web/**` (incluido `apps/web/package.json`)
  - `pnpm-lock.yaml`
  - `pnpm-workspace.yaml` (solo si la instalación o la generación lo exigen; justifícalo)
  - `specs/001-api-mvp/checkpoints/T23.md`
- Criterios de aceptación: **CA-21**.
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile` (tras tu cambio) → verde
  - `pnpm --filter @fo/web typecheck` (incluye `svelte-check`) → verde
  - prueba automatizada del formulario de `/spike-form` (POST con URL `http://…` → error en `url`; URL `https://…` y plataforma válida → éxito) → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde (el backend no debe cambiar)
- Checkpoint: `specs/001-api-mvp/checkpoints/T23.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Spike de frontend según `plan.md` §T23. **La rama no se integra**: es evidencia para la feature de frontend.

1. Sobre SvelteKit **3.4.1**, Svelte **5.59.2**, Vite **8.4.0**, adapter-cloudflare **9.0.1** y plugin-svelte **7.3.2**, **sin cambiar esas versiones**, instala con versiones exactas (`--save-exact`) los candidatos de la tabla del plan: `tailwindcss` + `@tailwindcss/vite` 4.3.5, `bits-ui` 2.22.0 (y su peer `@internationalized/date` compatible), `sveltekit-superforms` 3.1.0, `formsnap` 2.1.0, y `zod` igual a la de la API (4.6.7). Si un candidato ya no es el último compatible o falla, prueba la versión vigente compatible y anota por qué.
2. Configura Tailwind v4 (`@tailwindcss/vite` en `apps/web/vite.config.ts`, `src/app.css` con `@import "tailwindcss"`, importado en `+layout.svelte`).
3. Genera con el CLI de shadcn-svelte 1.8.2 Button, Input, Checkbox y Form (`components.json`, `src/lib/utils.ts`, `src/lib/components/ui/**`). Anota la fecha y el comando exacto, porque el registro remoto no se fija con la versión del CLI. Si el CLI pide interacción, usa sus banderas no interactivas; si no puedes, anota el bloqueo.
4. Ruta `apps/web/src/routes/spike-form/{+page.server.ts,+page.svelte}`: Superforms (adaptador Zod de la versión instalada, compruébalo contra el código de 3.1.0, no contra tutoriales de la v2) y campos/errores de Formsnap con el `createSocialLinkSchema` de `@fo/shared` **sin duplicarlo**. Acción inválida → 400 con errores y valores preservados; válida → éxito sin tocar D1. Usa el Checkbox generado para `visible` y runes de Svelte 5.
5. Prueba automatizada mínima del formulario (p. ej. `apps/web/test/spike-form.test.ts` con la configuración mínima local que haga falta).
6. Si dispones de un navegador, verifica `use:enhance`, el POST sin JS, Tab entre campos, Checkbox con espacio y la ausencia de avisos de hidratación. Si no lo tienes, anótalo como **no verificado**; no lo inventes.
7. En el checkpoint: versiones **resueltas** exactas (de `pnpm list` o el lockfile), comandos, resultados y conclusión: `éxito` | `bloqueo` (con error reproducible, paso mínimo y alternativa compatible). No afirmes éxito con solo instalar o compilar. Sin bajar Kit/Svelte ni sustituir librerías por código propio en silencio.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar (store compartido). La instalación nueva necesita red al registro de npm; si no la tienes o un comando queda bloqueado por permisos, **no cambies el sandbox**: anota el bloqueo y avisa.
- No edites `packages/**`, `.github/**`, `.pnpmfile.cjs`, `package.json` raíz, `docs/**` ni `specs/**` (salvo tu checkpoint). No toques `onlyBuiltDependencies` ni amplíes permisos de build sin justificarlo en el checkpoint.
- Si levantas `pnpm dev` o `preview`, usa el puerto **5312** y detenlo al terminar.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable (rama, último commit, archivos sin commit, pruebas con resultado y hora de `scripts/sdd/now.sh`, bloqueo, siguiente acción). Anota tu terminal (`echo $HC_TERMINAL_ID`).
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- Sin secretos en checkpoints ni commits; `.dev.vars` nunca se sube.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T23 implementer <estado>: specs/001-api-mvp/checkpoints/T23.md"`.
