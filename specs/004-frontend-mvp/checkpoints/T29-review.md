# T29 — Checkpoint de reviewer

- Fecha: 2026-12-03 23:42 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Estado: en-curso
- Rama: `feat/004-t29-home`; worktree verificado; base `06fb76a`; HEAD `b1b546e`.
- Coordinador: t6g

## Avance
- [x] Encargo, rol y ubicación verificados. Solapamientos Concord solo por directorio, archivos de otras tareas.
- [ ] Revisión de contrato, diseño y pruebas.

## Pruebas
Pendientes.

## Siguiente acción
Revisar fuentes, diff, capturas y ejecutar pruebas.

## Avance de revisión
- Diff limitado al alcance ampliado; refactor y aserciones revisados. Evidencia de cinco recientes muestra hueco en escritorio.
- Vitest web: 27 archivos y 75 pruebas aprobadas. `check-tokens.sh` y presupuesto: aprobados; inicio 0 bytes gzip.
- E2E y evaluación visual en curso.

## Veredicto: cambios

### Hallazgos bloqueantes

1. **Rejilla de cinco deja hueco** — `apps/web/src/routes/(public)/+page.svelte:110`. Reproducido en `evidence/T29/cinco-recientes-1280.jpg`: tres columnas en la primera fila y dos en la segunda, con una celda vacía. CA-16 exige 5 o 6 sin huecos. Ajustar la disposición para cinco elementos sin hueco y agregar comprobación visual o geométrica para cinco y seis.
2. **Contraste del subtítulo no garantizado sobre imagen clara** — `apps/web/src/routes/(public)/+page.svelte:28`. Deducido del CSS: la capa `ink` (#141414) al 55% sobre blanco produce aproximadamente #7e7e7e, contraste blanco de 4.06:1, inferior a 4.5:1 para el subtítulo de 18px. Reproducir con una imagen blanca o muy clara detrás del subtítulo; aumentar la opacidad o proporcionar un fondo que garantice AA, respetando o proponiendo la modificación del token de diseño.
3. **Redes con texto largo pueden desbordar móvil** — `apps/web/src/routes/(public)/+page.svelte:158`. Deducido: `label` y `handle` admiten cada uno hasta 200 caracteres (`packages/shared/src/schemas/social.ts:32`), pero el enlace flex no limita ancho ni permite partir palabras. Una etiqueta de 200 caracteres sin espacios en 375px excede el contenedor. Limitar ancho y habilitar partición de palabras; probar ambos campos largos sin desbordamiento.

### Sugerencia
- `apps/web/src/routes/(public)/+page.svelte:164`: en la semilla se ve «Red demo facebook· demo_facebook», sin espacio antes del separador. Hacer explícita la separación y distinguir nombre de cuenta de plataforma para facilitar lectura.

## Comprobaciones de los puntos del coordinador
- Hero: reproducido con fotografía local interceptando las respuestas de media, sin modificar semilla; el elemento mide 1280 × 449.69 px, igual que el hero, y usa `object-fit: cover`. El marcador «Foto» es parte de la imagen de prueba, no un hueco. La foto probada se recorta y cubre; la garantía de contraste para imágenes claras falla como se describe arriba.
- Redes y contacto: medidos con Playwright en 1280; enlaces de la semilla tienen altura 44 px y ancho mínimo 97 px. No se confirma que sean objetivos pequeños; el texto de semilla es legible al tamaño original, aunque el separador carece de espacio. No se comprobó cada posible dato largo visualmente.
- Revisadas las doce capturas de evidencia en ambos anchos: estados completos, legibles a tamaño original y sin desborde visible de la semilla; `screenshots.sh T29 --check` pasa. Cinco y completa son idénticas porque la semilla tiene cinco recientes.

## Contrato y pruebas
- Diff y log: archivos dentro del alcance original y ampliaciones. Refactor: mismas reglas CSS y clases del cuerpo, `{#key}`, acción `embedFacade` y HTML; `content-body` no añade h1 ni metadatos de nota. T07 pasa.
- Orden, condicionales, CTA, hero prioritario, filtro de destacada, textos y parámetros DEV revisados en código. `csr=false` heredado en layout raíz. JSON-LD PoliticalParty y `sameAs` pasan por serializador que escapa `<`, incluido `</script>` y `<!--`; el esquema público no expone logo. Aserciones heredadas excluyen solo `application/ld+json`.
- `pnpm --filter @fo/web test`: 27 archivos, 75 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado. `node scripts/frontend/bundle-budget.mjs`: aprobado, inicio 0 bytes gzip.
- `FO_TASK=T29 pnpm --filter @fo/web test:e2e t29- t07- t06- t03- --workers=2`: 56 aprobadas, 2 omitidas (proveedores reales); incluye axe y SEO.
- `scripts/frontend/screenshots.sh T29 --check`: aprobado. Lighthouse previo: 100 en cuatro categorías, LCP 1697 ms, CLS 0; no repetido según encargo. No se verificó INP del visor, fachada ni compartir en esta revisión de landing.
- Puerto 5229 detenido; 5429 no se abrió.

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | Bordes, sistema, teclado, contenido, rendimiento y 375/1280 | Rejilla de cinco y robustez de enlaces requieren corrección; identidad editorial coherente. |
| Impeccable | context, craft-floor, audit, critique A/B secuenciales y detect | Detector `[]`; accesibilidad 2/4, rendimiento 4/4, tema 3/4, responsive 2/4, integridad 3/4. Hallazgos y límites arriba. |
| Review animations | SKILL y STANDARDS | Sin animación nueva en la landing; no se aprecia necesidad de movimiento decorativo. |

- Corregido: nada; revisión sin edición de código.
- Descartado: nueva paleta, fuente y animación por DESIGN.md.
- Propuesta a DESIGN.md: resolver el conflicto entre overlay fijo 55% y contraste AA sobre fotos claras.
- Questions skipped: encargo no interactivo.

## Cierre
- Fecha: 2026-12-03 23:44 CST (America/Mexico_City). Estado: hecho; veredicto cambios.
- Pendiente sin commit: este checkpoint. Sin commits ni cambios de aplicación.
- Siguiente acción: coordinador verifica hallazgos y despacha correcciones.
