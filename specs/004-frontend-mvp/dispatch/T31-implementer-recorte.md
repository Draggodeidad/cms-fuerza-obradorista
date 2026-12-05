# Encargo T31 — recorte de S-03 (solo presupuesto)

- Feature: 004-frontend-mvp · ID: T31 · Rol: implementer
- Rama: `feat/004-t31-public-post`
- HEAD esperado: `647a495`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T31`
- Coordinador: terminal `t6g`

Tu aviso de 13:46 no es un bloqueo: falta aplicar el recorte. **Cuota de Codex baja:** trabaja
solo en esto, sin Lighthouse (el LCP lo investiga el coordinador aparte), sin suite E2E completa,
salidas filtradas.

Objetivo: S-03 ≤ 61 440 B (hoy 62 007 B) sin perder SSR, compartir, fachadas ni relacionadas.

Medición del coordinador de los chunks exclusivos de S-03 (gzip): nodo de la página con
`share.svelte` 1493 B, fachadas de `content-body` 1471 B, `card-news` + icono de marcador
826 + 305 B, `article-view` 892 B, `format` 778 B, `content-body` 320 B.

Prueba, en este orden, y para al llegar al presupuesto (mide tras cada paso con
`node scripts/frontend/bundle-budget.mjs`):
1. `share.svelte`: quita el estado y la lógica que no aportan (p. ej. `ready`/`disabled` si el
   botón puede funcionar sin él; un solo manejador); textos y comportamiento iguales.
2. `+page.svelte`: que el estado del aviso «copiado» y el resto no dupliquen marcado; las clases
   largas repetidas en `share-link` ya están en CSS: bien.
3. Relacionadas: si `card-news` arrastra el icono de marcador solo para notas sin portada y las
   relacionadas pueden pasarse sin ese caso, **no** edites `card-news` (fuera de alcance); anótalo
   como propuesta.
Si tras 1–2 no llegas, **para**: registra cuánto falta y las propuestas con bytes estimados, y
avisa como bloqueado. No edites archivos fuera de tu alcance.

Al final: `FO_TASK=T31 pnpm --filter @fo/web test:e2e t31- --workers=2`, `pnpm lint &&
pnpm typecheck`, checkpoint breve con `## Skills`, commit, árbol limpio y
`hc send t6g "T31 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T31.md"`.
