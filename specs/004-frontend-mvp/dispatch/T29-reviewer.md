# Encargo T29 — reviewer

- Feature: 004-frontend-mvp
- ID: T29 (S-01 Landing)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `06fb76a`
- Rama: `feat/004-t29-home`
- HEAD a revisar: `b1b546e`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T29`
- Documentos: tarjeta T29 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T29-implementer.md` y la ampliación `dispatch/T29-implementer-ampliacion.md` (secciones 1 y 2), `spec.md` (CA-16, CA-47, CA-48, CA-50, S-32, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Datos por superficie, §CSP y cabeceras), inventario S-01 (y §4/§5), `packages/server/src/public/index.ts` (`getHome`), cabeceras de `public/**` y `$lib/content/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T29-review.md` (heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T29/review/`. Puerto 5229 (preview 5429); ciérralos. No modifiques datos de la semilla.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens`, `node scripts/frontend/bundle-budget.mjs`, `FO_TASK=T29 pnpm --filter @fo/web test:e2e t29- t07- t06- t03- --workers=2` (axe, `@seo`). La suite completa la corre el coordinador al integrar (el fallo de `t23-editor › arrastre` que vio el implementer es un intermitente de esa prueba, ajeno a T29).
3. **Refactor `content-body` (ampliación 1):** `article-view` produce el mismo HTML y aspecto que antes (compara contra `06fb76a`: clases, `{#key}`, `embedFacade`, estilos); `content-body` sin `h1` ni datos de nota.
4. **Aserciones de scripts (ampliación 2):** solo excluyen `application/ld+json`; la intención «0 JS ejecutable» se mantiene.
5. **Contrato S-01:** orden hero → destacada → recientes → quiénes somos → galería → redes → contacto; cada sección se oculta si está vacía (con todo vacío, solo el hero); hero con `responsive-image`, `fetchpriority="high"`, sin `lazy`, tipográfico sin imagen y sin hueco; CTA interno/externo (`rel="noopener"`); un solo `display`; JSON-LD `Organization`/`PoliticalParty` con `sameAs` y escape de `</script>`/`<!--`; `csr = false` y 0 KB; parámetros de desarrollo protegidos con `import.meta.env.DEV`; textos en `ui-text/public-home.ts`.
6. **Puntos que vio el coordinador en `completa-1280.jpg` (confírmalos o descártalos con motivo):**
   - «Lo más reciente» con 5 notas en rejilla de 3 columnas deja un hueco en la segunda fila: CA-16/S-32 piden «5 o 6 sin huecos»;
   - la imagen del hero no cubre el hero (el marcador «Foto» flota en el centro): comprueba con una imagen real cómo se recorta y si el texto mantiene contraste AA sobre ella;
   - los enlaces de «Redes sociales» y «Contacto» parecen pequeños y con texto poco legible («Red demo facebook- demo_facebook»): objetivos ≥ 44 px y nombre legible.
7. **Rendimiento:** Lighthouse ya dio 100 en todo (LCP 1697 ms, CLS 0, `evidence/T29/lighthouse.json`); no lo repitas salvo que un cambio lo justifique.
8. **Diseño** frente a `DESIGN.md` en 375 y 1280: sin desborde, objetivos ≥ 44 px, foco visible, capturas de **Evidencia** completas y legibles (míralas).

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Distingue lo que reprodujiste de lo deducido del código. Si un defecto está en un componente compartido de otra tarea (T06/T07), anótalo aparte, no como bloqueo de T29. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T29 reviewer hecho: specs/004-frontend-mvp/checkpoints/T29-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
