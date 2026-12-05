# Encargo T35 — cambios de revisión (ronda 1)

- Feature: 004-frontend-mvp · ID: T35 · Rol: implementer
- Rama: `feat/004-t35-feeds`
- HEAD revisado: `a7e7f71`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T35`
- Revisión: `specs/004-frontend-mvp/checkpoints/T35-review.md` (sin commit en tu worktree: **no la incluyas** en tus commits ni la borres)
- Coordinador: terminal `t6g`

## Hallazgos verificados por el coordinador

1. **Bloqueante (confirmado):** `(feeds)/xml.ts` no filtra caracteres que XML 1.0 no admite. `title`
   (`packages/shared/src/schemas/posts.ts:34`) solo limita longitud; el reviewer publicó una nota
   con U+0001 y el RSS salió con el carácter literal (documento inválido, CA-26).
   **Corrección:** una función en `xml.ts` que quite (no reemplace por entidades: `&#1;` también es
   inválido en XML 1.0) todo carácter fuera de `#x9 | #xA | #xD | [#x20-#xD7FF] | [#xE000-#xFFFD] |
   [#x10000-#x10FFFF]` (incluye sustitutos sueltos), aplicada dentro de `escapeXml` para que
   cubra todos los valores (ítems, `siteName`, descripción, URLs).
   **Prueba:** unitaria Vitest junto al código (`(feeds)/xml.test.ts`) con U+0000, U+0001, U+000B,
   U+FFFE, un sustituto suelto, emoji (se conserva), tab/LF/CR (se conservan) y los cinco escapes.
   No hace falta crear notas reales en E2E.
2. **Descartado (BOM):** el encargo era ambiguo; un BOM no abre nada (como mucho el primer grupo
   queda ilegible y ese bot cae en `*`, más restrictivo) y `Response.text()` lo elimina antes del
   smoke. No cambies `deploy-smoke.mjs` por esto.
3. **Sugerencia del coordinador:** renombra `blocksAllRobots` a algo que diga lo que hace
   (p. ej. `matchesRobotsPolicy`), en el mismo archivo y sus pruebas, en un commit `refactor` aparte.

## Verificación (filtra las salidas; sin suite completa)

`pnpm --filter @fo/web test && pnpm --filter @fo/web check && pnpm lint && pnpm test:deploy && FO_TASK=T35 pnpm --filter @fo/web test:e2e t35- --workers=2`.
Añade una sección al checkpoint y avisa: `hc send t6g "T35 implementer hecho: specs/004-frontend-mvp/checkpoints/T35.md"`.
