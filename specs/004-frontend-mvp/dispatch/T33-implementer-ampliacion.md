# Encargo T33 — ampliación de alcance (respuesta al bloqueo de 12:28)

- Feature: 004-frontend-mvp
- ID: T33 (S-05 Álbum con visor) · Rol: implementer
- Commit base: `b437f3d` (sin cambios)
- Rama: `feat/004-t33-lightbox`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T33`
- Encargo principal: `specs/004-frontend-mvp/dispatch/T33-implementer.md` (sigue vigente en todo lo demás)
- Coordinador: terminal `t6g`

## Decisión del coordinador

Bloqueo verificado: `apps/web/src/lib/media.ts` reexporta `mediaUrl` de `@fo/shared/media`, y ese
módulo crea `imageMimeTypeSchema` (Zod) al cargarse. Solo `media.test.ts` usa `mediaUrl` desde
`$lib/media`; `responsive-image.svelte` solo usa `mediaSrcset`. Hasta T33 no se notaba porque
las páginas públicas no enviaban JS de cliente. T31 (que también hidrata) lo heredará de tu
corrección cuando se integre.

## Alcance añadido (solo estos archivos)

- `apps/web/src/lib/media.ts`
- `apps/web/src/lib/media.test.ts`
- `scripts/frontend/bundle-budget.mjs` **solo** si, después de la corrección de Zod, el `ENOENT`
  del mapa de fuentes persiste (ver abajo).

## Contrato

1. **Commit `fix(web): …` propio:** `$lib/media.ts` deja de reexportar `mediaUrl` (no importa
   nada de `@fo/shared`). `media.test.ts` conserva el caso de `mediaUrl` importándolo
   directamente de `@fo/shared/media` (Vitest corre en Node: Zod ahí no afecta al bundle).
   No toques `responsive-image.svelte` ni `packages/**`.
2. Repite `pnpm --filter @fo/web test` y `node scripts/frontend/bundle-budget.mjs` sin otros
   procesos de build en paralelo. S-05 debe quedar ≤ 60 KB gzip y sin Zod.
3. **Si el `ENOENT` del `.map` persiste:** identifica el chunk (qué módulo lo genera, por qué no
   tiene `.map`). Si la causa está en el verificador, corrígelo en un commit
   `fix(frontend): …` aparte, **sin relajar ninguna regla** (sigue fallando ante Zod, Tiptap,
   Better Auth o `components/admin`, y ante un chunk con código propio sin mapa que no pueda
   inspeccionar). Añade una prueba si el script tiene pruebas; si no, documenta en el checkpoint
   cómo lo comprobaste (p. ej. reintroduciendo temporalmente la reexportación y viendo que
   falla). Si la causa está en tu ruta, corrígela en tu código. Si no se puede sin otros archivos,
   bloqueo con el detalle.
4. Después: suite completa (`--workers=2`, sin builds en paralelo), `pnpm build && pnpm lint &&
   pnpm typecheck && scripts/sdd/check.sh`, Lighthouse de `/galeria/<slug de la semilla>` y cierre
   del checkpoint con `## Skills`.

## Reglas

- Todo lo demás del encargo principal sigue vigente (sin avisos intermedios, bloques con commit,
  checkpoint añadido, sin push, sin `Co-authored-by`).
- Al terminar o bloquearte: `hc send t6g "T33 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T33.md"`.
