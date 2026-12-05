# T07 — Checkpoint de reviewer

- Fecha: 2026-12-02 05:10 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Tarea: T07
- Rol: reviewer
- Estado: en-curso
- Rama: `feat/004-t07-content-view`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T07`
- Commit base: `22792cdcbccfe64db5e4e0a6cecfd0546bbfa0fb`
- Último commit: `fb1a573`
- Terminal coordinador: `t6g` · Sesión Codex: `codex:36eb3aa1`

## Avance
- [x] Encargo y rol leídos; worktree y rama verificados.
- [ ] Revisar contrato, diseño y ejecutar pruebas.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer documentos y comparar implementación con el renderizador real.

## Revisión y veredicto

**Veredicto: cambios.** Además de los problemas a–f ya comunicados por el coordinador, se encontró lo siguiente:

1. **Bloqueante — integración pública sin mecanismo probado:** `apps/web/src/lib/content/article-view.svelte:42` monta `embedFacade` como acción de Svelte, pero `apps/web/src/routes/+layout.ts:1` establece `csr = false`; solo `/dev/ui` y `/admin` lo habilitan. Reproducción: montar este componente en una ruta pública que herede el layout raíz con JS habilitado: no se hidrata ni se ejecuta la acción y solo queda el enlace, sin botón de activación. La prueba `t07-content.e2e.ts:22` usa exclusivamente `/dev/ui` con CSR. El encargo exige explicar **con prueba** cómo se activa en público; el checkpoint del implementer reconoce que depende de trabajo futuro sin demostrarlo. Corrección: entregar una entrada de JS compatible con SSR sin CSR, o definir y probar explícitamente su integración en las tareas consumidoras; mantener el fallback sin JS y CSP estricta.
2. **Bloqueante — evidencia de proveedores no comprueba reproducción real:** `apps/web/e2e/t07-content.e2e.ts:10` intercepta y responde HTML sintético para todos los iframes; `embed-facade.ts:32` usa el plugin de publicaciones de Facebook incluso para las URL de video/reel/watch admitidas por el parser, y `:44` usa directamente una URL de iframe de X en vez del widget indicado en ADR-0020. Un 200 de URL ficticia no demuestra que se muestre la publicación. Reproducción: probar con publicaciones reales accesibles de cada variante, en particular Facebook video y X, con CSP; verificar que el contenido se muestra, no solo que se solicita un iframe. Corrección: implementar la integración soportada por proveedor o documentar y resolver la incompatibilidad con el coordinador, y añadir verificación representativa. La validez de cada integración externa queda sin verificar; no se afirma que todas fallen.

## Contrato y alcance
- `git log 22792cd..HEAD`: `4bf8970`, `fb1a573`; diff limitado al alcance ampliado del encargo implementer, checkpoint y evidencia.
- Se ejecutó `renderContent` real mediante `tsx` con párrafo, H2/H3, negrita, cursiva, subrayado, enlace con `&`, salto, listas, cita, separador, imagen con pie y cinco proveedores. Generó figuras `embed-facade`, `data-provider`/`data-id`, imagen YouTube y enlace original; la demo reproduce la forma básica, pero usa HTML manual e imagen sin `srcset` (ya comunicado en e). Se comprobaron también rutas de YouTube corta, Facebook video e Instagram reel con guion bajo. No se ejecutó en navegador el HTML generado ni se verificó exhaustivamente la red con todos los casos límite: la prueba existente solo observa cinco dominios simulados y no registra todos los terceros ni `i.ytimg.com`.
- El parser exige correspondencia proveedor/id/URL y permite los cinco proveedores; la acción construye hosts fijos, codifica IDs y la URL de Facebook. Iframes con `title`, `loading`, `referrerpolicy`, `allow` limitado para YouTube y foco; no hay `sandbox`. No se verificaron permisos mínimos por proveedor en servicios reales. No se detectó una vía de inyección en el contrato saneado examinado.
- Ancho de lectura `reading-max`, fecha mediante `formatDate` y crédito de portada presentes. No se pudo validar visualmente portada con crédito porque la demo establece `cover: null`; las capturas existentes tampoco cubren ese estado. La portada hasta 1200px es opcional en DESIGN.md.
- `check-tokens.sh` sí recorre archivos `.svelte` completos, incluido `<style>`, pero sus regex no detectan medidas CSS literales generales ni `aspect-ratio`; su resultado verde no garantiza CA-43 (complementa f).

## Pruebas
| Comando | Resultado |
|---------|-----------|
| `pnpm --filter @fo/web test` | Correcto: 17 archivos, 39 pruebas. |
| `scripts/frontend/check-tokens.sh` | Correcto, con la limitación indicada. |
| `FO_TASK=T07 pnpm --filter @fo/web test:e2e t07-` | Correcto: 6 pruebas en escritorio y móvil, incluye axe; proveedores simulados. |
| `ss -ltn 'sport = :5207'` | Sin proceso escuchando al finalizar. |

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | Criterios §5, sistema, bordes, teclado, copy y revisión del código | Los problemas visuales comunicados por el coordinador persisten; no se repiten aquí. |
| Impeccable | `context`, craft-floor, audit y critique A/B en un contexto; `detect --json` | Detector `[]`. Auditoría limitada: accesibilidad 2/4, rendimiento 3/4, tema 4/4, responsive 2/4, integridad 1/4; las redes reales y portada no se verificaron visualmente. |
| Emil Kowalski | `review-animations` y `STANDARDS.md` | Activación inmediata, sin animación que evaluar; foco se transfiere al iframe y se reserva altura, aunque la proporción de proveedores es incorrecta (ya comunicado). |

Questions skipped: encargo no interactivo.

- Corregido: nada; rol de revisión sin editar código.
- Descartado: añadir animación o cambiar identidad, contrarios al alcance y DESIGN.md.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.

## Cierre
- Fecha: 2026-12-02 05:11 CST (America/Mexico_City)
- Estado: hecho; veredicto `cambios`.
- Archivos pendientes sin commit: `specs/004-frontend-mvp/checkpoints/T07-review.md`.
- Bloqueo: ninguno para entregar la revisión; reproducción externa y montaje público quedan sin verificar según se indica.
- Siguiente acción: coordinador verifica hallazgos y asigna correcciones; no se hicieron commits ni push.

## Segunda revisión

- Inicio: 2026-12-02 10:18 CST (America/Mexico_City)
- Estado: en curso. Rama y worktree verificados; HEAD `ad35aea58e357c36b7e65c536e2771f87ec70591`.
- Siguiente: revisar documentos, cambios y ejecutar pruebas.

### Veredicto: cambios

**Bloqueantes**

1. `apps/web/src/lib/content/article-view.svelte:102` y `:130`: las tarjetas se expanden a toda la columna; a 1280 la de TikTok mide 680 × 1272 px (área interior ~646 × 1148) y las de Facebook e Instagram 680 × 604 px, casi todo vacío. Reproducción: abrir `/dev/contenido` a 1280; ver `evidence/T07/review/lectura-1280.png`. En 375 también se acumulan grandes espacios vacíos. Limitar y centrar el ancho de verticales y publicaciones según tamaños razonables de proveedor, conservando proporción y reserva antes/después del clic.
2. `apps/web/e2e/t04-catalog.e2e.ts:23`: la excepción excluye cualquier `<a href>` en línea dentro de `p`, `li`, `blockquote` o `figcaption`, incluso `<a href="..." role="button">` o `role="menuitem"`. Reproducción: insertar uno pequeño dentro de un párrafo del catálogo; la condición retorna antes de medirlo aunque el selector lo incluye como control. Restringir a enlaces semánticos de texto sin rol de control y cubrir el caso negativo con una prueba.

**Sugerencias**

- `apps/web/src/lib/content/demo-youtube.jpg` y `demo-source.ts:88`: el ejemplo usa una copia local de una miniatura comercial identificable. Sustituir por placeholder neutral local para capturas y ejemplo, manteniendo el HTML generado con `i.ytimg.com`; no se ha verificado una licencia de esa copia. La captura propia también muestra el videoclip remoto.
- `apps/web/src/lib/content/demo-source.ts:9` y `article-view.svelte:85`: la figura del cuerpo aparece a 128 px porque la fuente declara 128 × 128 y el CSS solo limita el máximo; la portada se fuerza a todo el ancho. DESIGN.md no prescribe proporción ni escalado para imágenes del cuerpo, así que no hay incumplimiento demostrable. Usar un fixture de tamaño realista para valorar la composición; evitar concluir que deba ampliarse toda imagen pequeña.

### Comprobación de hallazgos previos y cambios a–f

- Hallazgo 1, integración pública: **resuelto para el contrato solicitado**. `article-view.svelte:2` documenta CSR; `dev/contenido/+page.ts` activa CSR y rechaza producción; E2E comprueba SSR sin JS y activación tras hidratar. La integración efectiva en T31/T33 sigue pendiente de esas tareas; no se ejecutó preview de producción.
- Hallazgo 2, proveedores: **parcial**. Facebook selecciona `video.php` para videos, reels y watch, `post.php` para publicaciones; prueba unitaria pasa por parser real. X inserta widgets.js después del clic y maneja error. El implementer registró prueba @red verde con CSP, pero esta verifica carga de marco, no contenido legible; no se repitió por instrucción y sigue sin demostrar reproducción real. `m.facebook.com` figura en `vite.config.ts:53` y la prueba T03; ADR-0026 aún enumera solo `www.facebook.com`, divergencia autorizada por el coordinador que debe reconciliarse en ADR.
- (a) **parcial**: tarjeta de superficie, marca, botón y enlace diferenciados y miniatura presentes; dimensiones desproporcionadas, hallazgo 1. El encargo pide tarjeta del sistema mientras DESIGN.md describe fachada oscura: registrar decisión de diseño para reconciliar fuentes.
- (b) **parcial**: selección 16:9, vertical y post implementada; ancho no limitado y los posts usan altura fija de reserva, no contenido adaptable del iframe. Capturas propias y CSS líneas 103–154.
- (c) **resuelto**: enlaces del cuerpo son inline (`:81`); excepción de prueba tiene el hueco del hallazgo 2.
- (d) **resuelto**: `li > p` sin margen y separación `sm`, menor que `lg` de párrafos (`:96–100`).
- (e) **resuelto**: `demo-fixture.test.ts` compara exactamente `renderContent` con fixture; Vitest pasa, contiene nodos y cinco proveedores. El HTML conserva miniatura remota.
- (f) **resuelto con límite**: proporciones derivadas en variables locales, sin `aspect-ratio` ni medidas literales adicionales en las reglas señaladas; `min-height` usa token. El script de tokens no verifica todas las medidas CSS.

### Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste | §5: bordes, sistema, copy, teclado, 375 y 1280 | Jerarquía de lectura y enlaces claros; tamaños de fachadas bloqueantes. |
| Impeccable | context, craft-floor, mode-read, audit y critique A/B, detect --json; capturas propias | Detector `[]`; accesibilidad 3/4, rendimiento 3/4, tema 4/4, responsive 2/4, integridad 2/4. Redes reales no verificadas en esta pasada. |
| Emil | review-animations y STANDARDS | Activación inmediata sin animación; no se propone movimiento. |

Questions skipped: encargo no interactivo. No se corrigió código; descartados cambios de identidad o animación. Propuesta: reconciliar especificación de fachada en DESIGN.md y CSP en ADR-0026 con decisiones autorizadas.

### Pruebas y cierre

- `pnpm --filter @fo/web test`: 19 archivos, 47 pruebas correctas.
- `scripts/frontend/check-tokens.sh`: correcto, con límite indicado.
- `FO_TASK=T07 pnpm --filter @fo/web test:e2e t07- t04-`: 24 correctas, 2 @red omitidas conforme al encargo; axe incluido.
- Capturas propias `review/lectura-375.png` y `review/lectura-1280.png`, revisadas; contenido externo real de captura sujeto a disponibilidad de red.
- `ss -ltn 'sport = :5207'`: sin proceso escuchando al terminar.
- Alcance: diff `22792cd..ad35aea` comprende archivos T07 y ampliaciones documentadas; CSP/T03 y T04 autorizados por coordinador según checkpoint implementer. Sin cambios de código ni commits de revisión.
- Estado: hecho; sin bloqueo. Archivos sin commit: este checkpoint y capturas propias en `evidence/T07/review/`. Siguiente: coordinador verifica hallazgos y asigna correcciones.
