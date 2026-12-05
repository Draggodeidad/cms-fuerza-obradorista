# T12 — Checkpoint de reviewer

- Fecha: 2026-12-02 21:19 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T12 · Rol: reviewer · Estado: en-curso
- Rama: `feat/004-t12-editor` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T12`
- Commit base: `39efee7` · Último commit: `3102d74`
- Terminal coordinador: `t6g` · Sesión Codex: desconocida

## Avance
- [x] Encargo, instrucciones de rol, rama y worktree verificados. Concord detecta coincidencias de directorio con otras tareas, pero ningún archivo reclamado coincide.
- [ ] Revisar contrato, diseño y pruebas.

## Archivos pendientes (sin commit)
- Este checkpoint, en curso.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer encargo del implementer, documentos y diff; ejecutar pruebas solicitadas.

### Avance de revisión
- Vitest: 24 archivos, 63 pruebas aprobadas. `scripts/frontend/check-tokens.sh`: aprobado. `node scripts/frontend/bundle-budget.mjs`: aprobado; mide rutas públicas, no el chunk del editor.
- Diff y alcance verificados; examinados esquema, normalización, pegado, vistas de nodos, barra y capturas originales. E2E sigue ejecutándose.
- Siguiente: comprobar diseño en vivo, contraste, tamaño estimado y cerrar revisión.

### Avance de diseño y peso
- `impeccable context --target apps/web/src/lib/components/admin/editor/editor.svelte`: PRODUCT/DESIGN encontrados; `impeccable detect --json .../editor.svelte`: `[]`.
- Capturas propias `evidence/T12/review/live-{375,1280}.png`; inspección en navegador: ancho barra 1046/1266 px a 1280; color enlace rgb(122,30,43) sobre rgb(20,20,20), contraste calculado 1.80:1.
- Compilación aislada con Vite (`configFile:false`, entrada `engine.ts`, formato ES, minificado, salida `/tmp/t12-chunk-estimate`): 603541 bytes y 164241 bytes gzip. Incluye dependencias del motor y esquema; es estimación independiente, no chunk final integrado.

## Veredicto: cambios

### Hallazgos bloqueantes

1. **Contraste y fachada incorrecta** — `apps/web/src/lib/components/admin/editor/editor.svelte:493`, `node-views.ts:144`, `embed-preview.svelte:11`. Abrir documento completo: el enlace de cada publicación se ve guinda sobre negro; navegador calcula `rgb(122,30,43)` sobre `rgb(20,20,20)`, **1.80:1**, inferior a 4.5:1. La regla genérica `.tiptap a` gana a `embed.css:10`; afecta la fachada dentro del documento. La fachada propia reutiliza el comportamiento T07 pero construye su propio marcado y CSS: botón y enlace dicen ambos «Ver publicación original», aunque el botón carga el embed. Corregir especificidad, reutilizar la presentación y nombres de acción de T07, y probar contraste con axe en documento completo y diálogo de prueba.
2. **Barra de escritorio cortada y sin affordance** — `editor.svelte:318`, `editor.svelte:440`. A 1280, el ancho disponible es 1046 px frente a 1266 px de contenido: «Insertar publicación» se corta y deshacer/rehacer quedan fuera de vista. Son etiquetas contiguas sin aspecto de botón ni agrupación. Reproducir con documento completo; evidencia `completo-1280.jpg`. Agrupar y dar aspecto de controles, con iconos y nombres accesibles o permitir envolver de manera visible; mantener acceso a todas las acciones.
3. **Barra móvil solapa contenido y reserva una franja vacía** — `editor.svelte:434`, `editor.svelte:554`. A 375, `.toolbar-slot` conserva 44 px aunque la barra sale del flujo y queda fija; captura `barra-movil-375.jpg` muestra hueco y acción inferior cortada. En vivo `review/live-375.png` muestra además la acción fija del catálogo ocupando la zona inferior mientras el editor está visible, ocultando la barra. Coordinar reservas y capas con la acción fija, evitando tapar controles y hueco innecesario; verificar con teclado abierto y cierre, desplazamiento y foco.
4. **Falta etiqueta visible del campo** — `editor.svelte:27`, `editor.svelte:353`. El consumidor proporciona `label`, pero solo se usa en `aria-label`; el borde existe (`rule`, línea 432), aunque es tenue, y la captura vacío no identifica visualmente el área como campo. Reproducir en `/dev/ui#t12` sin foco. Renderizar etiqueta visible asociada al campo, manteniendo `aria-describedby` y borde perceptible conforme al sistema de campos.
5. **Estado seleccionado insuficientemente distinguible** — `editor.svelte:454`. Solo cambia el fondo a `primary-soft` sobre `surface` y no aporta borde u otra señal visible: contraste aproximado 1.2:1. Activar negrita y comparar con la barra. Añadir señal de selección y borde contrastante además de `aria-pressed`.

### Sugerencias y riesgos

- `t12-editor.svelte:53`: la demo monta al enfocar sección o visitar ancla, sin reserva de altura. El montaje desplaza el contenido inferior; protege la prueba T13 pero oculta el comportamiento de carga y produce salto en el catálogo. Reservar espacio o aislar las pruebas. No es el componente de producción.
- `node-views.ts:8`: el id derivado solo de `mediaId` se duplica si una imagen se inserta varias veces; el destino de requisitos apunta a la primera. Definir comportamiento explícito para duplicados con T14.
- `node-views.ts:17`: errores transitorios quedan cacheados durante la vida del editor; ofrecer reintento para fallas distintas de 404.
- Peso: estimación aislada 603541 bytes minificados / 164241 gzip de `engine.ts` con Vite, que incluye esquema y dependencias; no predice el chunk real compartido en producción. Medir con consumidor real al integrarse T20/T26.

## Contrato revisado

- Lista de nodos y marcas: prueba unitaria compara ambos conjuntos; StarterKit desactiva código, bloque de código y tachado, restringe encabezados; Tiptap añade atributos que `normalizeDocument` elimina.
- Ida y vuelta: `demoDocument` y máximos de texto/pie pasan las pruebas; no se ejercitan todos los límites estructurales ni todas las formas JSON válidas. Pegados Word, WhatsApp y web cubiertos por E2E; saneamiento elimina estilos, recursos y enlaces inválidos.
- Diálogos usan `linkHrefSchema` y `embedUrlSchema`, muestran errores y permiten probar; fachada requiere corrección indicada arriba.
- Imagen: GET tipado y caché por editor, 404 con quitar/reemplazar, falta de alt con edición y actualización de caché; pie limitado con constante compartida. No se verificó en vivo una edición de alt real con sesión API.
- Límites importan constantes compartidas, aviso cercano y validez Zod expuesta; la prueba de límite cubre texto y pie, no profundidad/nodos/bytes por separado.
- Barra tiene `toolbar`, flechas, roving tabindex y `aria-pressed`; ver hallazgos visuales y móviles. `injectCSS: false`, `import()` al montar; no hay transformación en `keydown` del contenido. IME/autocorrector real con teclado físico o móvil no verificado; E2E móvil no simula composición.
- API documenta `ContentDocument`, `value`, `valid`, `id`, `label`, `describedby`, `userId`, `isAdmin`; función `imageNodeId` exportada desde `node-views.ts`. La etiqueta accesible existe; falta su presentación visible.
- Axe de E2E cubre estado vacío y diálogo de enlace; no cubre fachada completa, diálogo embed ni todos los estados. El resultado verde no invalida el contraste medido.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | Bordes, sistema, teclado, copia, responsive y revisión visual 375/1280 | Problemas de barra, etiqueta y fachada arriba; se respetan tokens existentes. |
| Impeccable | Context, craft-floor, audit, critique A/B y `detect --json` | Detector `[]`; accesibilidad 1/4, rendimiento 3/4, tema 3/4, responsive 1/4, integridad 2/4. Revisión manual detecta contraste y solapamiento que el detector no identifica. |
| Emil Kowalski | Review animations: Antes / Después / Por qué | Sin animación propia relevante en editor; conservar movimiento reducido de diálogos compartidos. No se propone movimiento adicional. |

- Corregido: ninguno, rol reviewer.
- Descartado: nueva paleta, tipografía o animación; contradicen `DESIGN.md` o no son necesarias.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Pruebas finales y estado

- `pnpm --filter @fo/web test`: 24 archivos, 63 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `node scripts/frontend/bundle-budget.mjs`: aprobado para rutas públicas; no mide editor.
- `FO_TASK=T12 pnpm --filter @fo/web test:e2e t12- t04- t13- --workers=2`: 47 aprobadas, 5 omitidas por plataforma; incluye axe y CSP de los casos cubiertos.
- Puerto 5212 cerrado (`ss -ltn`). Sin commits ni cambios de código. Capturas propias sin commit en `evidence/T12/review/`.
- Estado: **hecho** · Bloqueo: ninguno · Fecha: 2026-12-02 21:22 CST (America/Mexico_City).
- Siguiente acción: coordinador reproduce hallazgos y devuelve bloqueantes al implementer.

## Ronda 2

- Fecha de inicio: 2026-12-03 02:30 CST (America/Mexico_City).
- Feature: 004-frontend-mvp · Tarea: T12 · Rol: reviewer · Estado: en curso.
- Rama: `feat/004-t12-editor` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T12` · Base: `3102d74` · HEAD: `7a07512`.
- Terminal coordinador: `t6g` · Sesión: `codex:3a023c9c`.
- Pendiente sin commit: este checkpoint y evidencia previa `evidence/T12/review/`; se añadirá evidencia propia en `evidence/T12/review-2/`.
- Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: revisar diff y ejecutar pruebas solicitadas.

### Avance
- Diff y alcance revisados; coincidencias Concord solo por directorio. Unitarias: 25 archivos, 64 pruebas aprobadas. Tokens y presupuesto de rutas públicas aprobados. E2E continúa.
- Capturas propias `review-2/live-{375,1280}.png`; en vivo barra escritorio `sticky` y móvil fija al enfocar, fachada con nombres distintos y colores corregidos. La etiqueta permanece dentro del borde.
- Siguiente acción: completar E2E, comprobar reservas y redactar hallazgos.

## Veredicto ronda 2: cambios

### Hallazgo bloqueante

1. **Etiqueta dentro del borde y franja que aparenta ser editable** — `apps/web/src/lib/components/admin/editor/editor.svelte:325`, `:336`, `:456`, `:604`. En `/dev/ui#t12`, tanto a 375 como a 1280, «Contenido» está dentro del borde del campo, a diferencia de las etiquetas de los campos del catálogo; el borde se aplica a todo `.editor-shell`. En móvil al enfocar, los 64 px de `padding-bottom` se añaden a `.editor-content`, fuera de `.tiptap`: quedan dentro del mismo borde y parecen espacio de escritura, pero no pertenecen al área editable. Reproducir con «Vacío» y foco; comparar `barra-movil-375.jpg` y `review-2/live-375.png`. Mover la etiqueta fuera del marco, mantener `aria-labelledby`, y colocar la reserva de forma que sea parte del área editable o esté visualmente fuera del campo, conservando el desplazamiento por encima de la barra. Verificar vacío y final del documento con foco, teclado y sin foco.

### Comprobación de los hallazgos y sugerencias anteriores

- **Fachadas:** corregidas en documento y diálogo: enlace `rgb(247,245,240)` sobre `rgb(20,20,20)` y acción blanca sobre guinda; las acciones se llaman «Ver publicación original» y «Ver video de YouTube» (o la plataforma). La mejora compartida de T07 cambia el texto al activar. Axe pasa para ambos estados.
- **Barra de escritorio:** botones agrupados, visibles y con nombres; 1046 px disponibles, sin corte a 1280. En vivo el slot es `sticky; top: 0`, no fijo abajo. `completo-1280.jpg` es captura de un elemento largo tras desplazar la página: registra la barra en su posición pegajosa durante la captura, no una barra fija en medio de la página. La barra pegajosa puede cubrir temporalmente contenido al desplazarse; comprobar el desplazamiento con el consumidor real y su encabezado.
- **Móvil:** slot de altura cero, barra fija solo con foco y separada del teclado mediante `visualViewport`; ya no compite con la acción del catálogo en las pruebas. La reserva visual restante se detalla en el hallazgo. E2E simula apertura y cierre del viewport; no verifica teclado ni IME reales.
- **Etiqueta y borde:** existe nombre visible asociado por `aria-labelledby`, y borde `subtle`; ubicación pendiente según hallazgo.
- **Estado activo:** borde guinda de 4 px además de `aria-pressed`; comprobación automatizada de contraste pasa.
- **Imagen repetida:** IDs numerados en orden; prueba unitaria cubre primera aparición y renumeración. **Error transitorio:** se elimina de caché y ofrece reintento; E2E lo cubre. **Demo:** montaje inicial con reserva; revisado en código. El arrastre T13 se excluyó conforme al encargo.
- Contrato y alcance: `git log` y `git diff 3102d74..7a07512` revisados; cambios en editor, demo, pruebas, textos compartidos y evidencia. Sin cambios de código por reviewer. El presupuesto solo mide rutas públicas y no demuestra el peso real del editor.

## Skills — ronda 2

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste | Bordes, sistema, teclado y responsive a 375/1280 | Inconsistencia del marco y zona de reserva descrita arriba. |
| Impeccable | context, audit y critique manual A/B; `detect --json` | Detector `[]`; accesibilidad 3/4, rendimiento 3/4, tema 4/4, responsive 2/4, integridad 3/4. |
| Review animations | Antes / Después / Por qué | Sin movimiento nuevo pertinente; no se propone animación. |

- Corregido: ninguno, rol reviewer. Descartado: paleta y animación nuevas, contrarias o innecesarias para el sistema. Propuestas a DESIGN.md / AGENTS.md: ninguna. Questions skipped: encargo no interactivo.

### Cierre

- `pnpm --filter @fo/web test`: 25 archivos y 64 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `node scripts/frontend/bundle-budget.mjs`: aprobado para rutas públicas.
- `FO_TASK=T12 pnpm --filter @fo/web test:e2e t12- t04- --workers=2`: 33 aprobadas, 1 omitida por plataforma.
- Puerto 5212 cerrado. Sin commits ni push; capturas propias sin commit en `evidence/T12/review-2/`.
- Estado: hecho · Bloqueo: ninguno · Fecha: 2026-12-03 02:33 CST (America/Mexico_City).
- Siguiente acción: coordinador verifica el hallazgo y devuelve el ajuste al implementer.
