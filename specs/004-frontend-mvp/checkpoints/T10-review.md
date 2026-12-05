# T10 — Checkpoint de reviewer

- Fecha: 2026-12-02 00:26 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T10 · Rol: reviewer · Estado: hecho
- Rama: 
- Worktree: 
- Commit base:  · HEAD: 
- Terminal Herdr: desconocida; coordinador: t6g · Sesión Codex: desconocida
- Archivos pendientes: este checkpoint sin commit. Sin cambios de código.

## Veredicto
**Cambios.** Además de los puntos ya comunicados por el coordinador, se encontraron los siguientes problemas.

## Hallazgos

1. **Bloqueante — selección única imposible:** , , . El único parámetro es , el input siempre permite múltiples y el drop acepta todos. En P-04 o P-10 selecciona o suelta dos imágenes: ambas se suben y se notifican, aunque se requiere una sola; el consumidor no puede impedir subidas sobrantes. Agregar un modo de una imagen que limite tanto selector como drop y defina reemplazo o rechazo antes de subir; mantener el modo múltiple para P-07/P-08.
2. **Bloqueante — sesión expirada no llega al formulario:** , . Con un 401,  produce  pero se reduce a texto interno; la única notificación externa es de éxito. Reproducir con 401 durante una subida en P-04/P-07/P-10 con cambios sin guardar: el formulario no puede abrir el diálogo A-07 ni coordinar la recuperación de sesión. Exponer el error tipado o un callback específico, conservando el mensaje individual y el borrador.
3. **Bloqueante — se pierde el nombre original en la biblioteca:** ; . Subir  guarda siempre  o  como . La búsqueda de P-08 consulta ese campo y la confirmación de eliminación lo usa; buscar «asamblea» deja de encontrarla y todos los archivos tienen el mismo nombre. Enviar un nombre derivado del archivo seleccionado con extensión coherente con el formato comprimido, sin enviar el original.
4. **Sugerencia — fondo de JPEG sin definir:**  y . Con WebP no disponible y un PNG transparente, el canvas transparente se codifica a JPEG sin componer un fondo explícito, lo que puede convertir zonas transparentes en negro. Componer sobre un fondo definido antes de JPEG y probar sus píxeles; la prueba actual cubre transparencia WebP pero no el fondo del fallback.
5. **Sugerencia — callback externo en el bloque de parseo:** . Si  lanza una excepción tras una respuesta 201, se muestra error y se ofrece reintento aunque el servidor ya guardó la imagen; el reintento crea otra. Separar el parseo del callback y no presentar una subida exitosa como fallo de red/servidor.

## Contrato y cobertura

- Multipart envía ,  y dimensiones admitidas por ; límites por archivo y formatos se comprueban en servidor.  y  se usan; 400/413/415/429 y red tienen texto por archivo. La pérdida del tipo de 401 se describe arriba.
- Alt y crédito son opcionales en el POST; el servidor guarda alt vacío y crédito nulo. El plan asigna su edición al selector T11 y P-08, con PATCH; publicación exige alt. La ausencia de campos en T10 por sí sola no es un defecto.
- Dimensiones mantienen proporción y no amplían imágenes pequeñas; canvas descarta metadatos;  pide orientación y se cierra. La prueba cubre EXIF, vacío, fallback y HEIC no decodificable; no verifica HEIC decodificable en un navegador compatible, foto real de 12 MP ni consumo de memoria de 30 fotos. Panorama se deduce del cálculo, no se probó con archivo real.
- La cola limita a tres XHR y una descodificación; generación invalida resultados al cancelar, desmontaje aborta XHR. Pruebas cubren cancelación de preparación y subida, desmontaje y reintento; no se probó con el mismo archivo dos veces ni bajo todas las carreras de eventos. Cancelación de una petición ya recibida por servidor no garantiza revertirla.
- Diff y commits dentro del alcance del implementador; evidencia de estados y tamaños presentes. La revisión no repite los seis hallazgos ya conocidos por el coordinador.

## Pruebas

| Comando | Resultado |
|---------|-----------|
| 
 RUN  v4.1.12 /home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T10/apps/web


 Test Files  17 passed (17)
      Tests  39 passed (39)
   Start at  00:26:40
   Duration  12.17s (transform 54.46s, setup 0ms, import 68.10s, tests 2.01s, environment 23.18s) | 17 archivos, 39 pruebas aprobadas |
|  | aprobado |
| 
Running 22 tests using 2 workers

  ✓   2 [chromium-mobile] › e2e/t10-upload.e2e.ts:4:1 › sube imágenes comprimidas y permite reintentar errores @axe (5.1s)
  ✓   1 [chromium-desktop] › e2e/t10-upload.e2e.ts:4:1 › sube imágenes comprimidas y permite reintentar errores @axe (5.4s)
  ✓   3 [chromium-mobile] › e2e/t10-upload.e2e.ts:63:1 › comprime una foto grande con orientación EXIF y elimina metadatos (1.7s)
  ✓   4 [chromium-desktop] › e2e/t10-upload.e2e.ts:63:1 › comprime una foto grande con orientación EXIF y elimina metadatos (1.6s)
  ✓   5 [chromium-mobile] › e2e/t10-upload.e2e.ts:124:1 › limita la cola a tres y cancela sin iniciar el cuarto antes de tiempo (1.7s)
  ✓   6 [chromium-desktop] › e2e/t10-upload.e2e.ts:124:1 › limita la cola a tres y cancela sin iniciar el cuarto antes de tiempo (1.7s)
  ✓   7 [chromium-mobile] › e2e/t10-upload.e2e.ts:165:1 › usa JPEG si WebP no está disponible y rechaza archivo vacío (1.5s)
  ✓   8 [chromium-desktop] › e2e/t10-upload.e2e.ts:165:1 › usa JPEG si WebP no está disponible y rechaza archivo vacío (1.3s)
  ✓   9 [chromium-mobile] › e2e/t10-upload.e2e.ts:239:3 › muestra error 400 por archivo (1.6s)
  ✓  10 [chromium-desktop] › e2e/t10-upload.e2e.ts:239:3 › muestra error 400 por archivo (1.5s)
  ✓  11 [chromium-mobile] › e2e/t10-upload.e2e.ts:239:3 › muestra error 415 por archivo (1.4s)
  ✓  12 [chromium-desktop] › e2e/t10-upload.e2e.ts:239:3 › muestra error 415 por archivo (1.6s)
  ✓  14 [chromium-desktop] › e2e/t10-upload.e2e.ts:239:3 › muestra error 401 por archivo (1.3s)
  ✓  13 [chromium-mobile] › e2e/t10-upload.e2e.ts:239:3 › muestra error 401 por archivo (1.5s)
  ✓  16 [chromium-mobile] › e2e/t10-upload.e2e.ts:239:3 › muestra error 429 por archivo (1.3s)
  ✓  15 [chromium-desktop] › e2e/t10-upload.e2e.ts:239:3 › muestra error 429 por archivo (1.6s)
  ✓  17 [chromium-mobile] › e2e/t10-upload.e2e.ts:273:1 › conserva transparencia WebP y comunica HEIC no decodificable (1.2s)
  ✓  18 [chromium-desktop] › e2e/t10-upload.e2e.ts:273:1 › conserva transparencia WebP y comunica HEIC no decodificable (1.1s)
  ✓  19 [chromium-mobile] › e2e/t10-upload.e2e.ts:313:1 › cancela durante la preparación sin iniciar la subida (3.1s)
  ✓  20 [chromium-desktop] › e2e/t10-upload.e2e.ts:313:1 › cancela durante la preparación sin iniciar la subida (3.1s)
  ✓  21 [chromium-mobile] › e2e/t10-upload.e2e.ts:357:1 › aborta la subida al desmontar el componente (1.6s)
  ✓  22 [chromium-desktop] › e2e/t10-upload.e2e.ts:357:1 › aborta la subida al desmontar el componente (1.4s)

  22 passed (33.5s) | 22 aprobadas, incluye axe móvil y escritorio |
|  | aprobado |
| State Recv-Q Send-Q Local Address:Port Peer Address:Port | sin listener al terminar |

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | Un sistema, bordes, copy, teclado y revisión de captura 375; contraste con DESIGN | Selector único y nombre persistido requieren corrección; no se aplican reglas de landing. |
| Impeccable | context, craft-floor, audit, critique A/B y detect --json | Detector: []; auditoría cualitativa (0–4): accesibilidad 3, rendimiento 2, tema 3, responsive 3, integridad 1; hallazgos arriba y los ya conocidos. No se hizo prueba física de dispositivo. |
| Emil / review-animations | Checklist de interacción y STANDARDS | Sin animación propia que ajustar; cancelación y estados revisados. |

- Corregido: ninguno; rol de revisión sin editar código.
- Descartado: sugerencias de paleta, fuente o animación contrarias a DESIGN.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Bloqueo
Ninguno.

## Siguiente acción
Coordinador: verificar hallazgos y enviar cambios al implementador; comprobar los casos de memoria y navegadores compatibles pendientes.

## Segunda pasada

- Inicio: 2026-12-02 05:10 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T10 · Rol: reviewer · Estado: en curso
- Rama: `feat/004-t10-uploader` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T10`
- Base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298` · Delta: `3cedd30..bc626e7` · HEAD: `bc626e7`
- Terminal coordinador: `t6g` · sesión: `codex:4dce2bbe`
- Pendiente sin commit: este checkpoint; capturas propias previstas en `evidence/T10/review/`.
- Pruebas: pendientes. Bloqueo: ninguno.
- Siguiente acción: revisar delta y contratos; ejecutar pruebas y mirar capturas.

- Avance: revisados el delta, los contratos y los puntos anteriores; identificado tratamiento silencioso de respuesta 2xx inválida. Vitest: 17 archivos y 39 pruebas aprobadas; `scripts/frontend/check-tokens.sh`: aprobado. E2E en curso.
- Siguiente acción: completar E2E, capturar y revisar 375/1280, cerrar puerto y registrar veredicto.

### Veredicto: cambios

**Bloqueante — respuesta aceptada sin resultado recuperable.** `apps/web/src/lib/components/admin/media/uploader.svelte:174`: si el servidor responde 201 con JSON inválido o incompleto (por ejemplo `{ "id": "test" }`, como en `apps/web/e2e/shots/t10.shots.ts:83`), el `catch` ignora el fallo y marca «Lista»; `onuploaded` no ocurre y `onbatchend` devuelve el archivo en ninguna de sus tres listas (`:94-101`). En P-07 no se puede asociar la imagen ya guardada y la interfaz informa éxito sin explicación; P-04/P-10 tampoco reciben su ID. Reproducir con esa respuesta simulada y escuchar `t10-result`. Exponer un estado de resultado no recuperable que identifique el archivo y permita localizarlo en biblioteca, sin reintentar automáticamente ni crear duplicados; cubrirlo con prueba de contrato.

### Comprobación de hallazgos anteriores

1. Selección única: corregida por `multiple` y límite de la primera imagen en input/drop (`:42-49`, `:113-127`, `:324`); permite nuevas selecciones sucesivas, por lo que el consumidor debe decidir cuál usar.
2. 401: corregido mediante `onsessionexpired` y `onfailure` (`:200-217`); E2E verifica evento de sesión y lote. El formulario aún debe abrir A-07.
3. Nombre: corregido con base saneada, longitud 180 y extensión del formato (`:145-161`); prueba de lote comprueba nombre. Los controles, separadores y nombre vacío tienen alternativa.
4. Fondo JPEG: corregido con composición sobre `surface` en `compress.ts:20-30`; E2E verifica píxeles.
5. Excepción de callback: corregido con `try` independiente (`uploader.svelte:185-191`); E2E comprueba que no ofrece reintento.

Coordinador a–f: a) progreso usa `Progress` y porcentaje (`:355-366`); b) `onbatchend` agrega resultados (`:82-106`), salvo el bloqueante anterior; c) miniatura usa Blob URL en vez de ImageData (`:137-140`); d) Zod valida la respuesta (`:20-36`, `:179`), con la excepción indicada; e) E2E accede por sección de desarrollo y no importa fuente desde la página; f) se indican formatos y límite, y drag de archivos cambia fondo/borde (`:293-322`).

### Contrato y cobertura

- `@fo/shared/dto` define interfaz `MediaItem`, no esquema completo existente; el esquema local corresponde a sus campos y reutiliza MIME y fecha compartidos. `multiple`, `onuploaded`, `onbatchend`, `onfailure`, `onsessionexpired` están tipados. Errores de compresión aparecen en el resultado de lote, no en `onfailure`.
- Cada selección/drop constituye lote independiente; pueden solaparse, y cada reintento crea lote nuevo tras cerrar el anterior (`:275-282`). El E2E cubre un lote de 30 y reintento, pero no comprueba explícitamente lotes solapados o reintento después de lote mixto; conclusión por lectura. Cancelación, retiro, reintento y desmontaje revocan URLs (`:108-110`, `:268-289`, `:372-377`); no se midió revocación en navegador.
- Diff base y commits dentro del alcance del implementador. Sin prueba de memoria real con 30 fotos de 12 MP ni HEIC decodificable en dispositivo.

### Pruebas y capturas

- `pnpm --filter @fo/web test`: 17 archivos, 39 pruebas aprobadas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- `FO_TASK=T10 pnpm --filter @fo/web test:e2e t10-`: 26 aprobadas, incluidos axe móvil y escritorio.
- Capturas propias `evidence/T10/review/inicial-{375,1280}.png`: inspeccionadas; estado inicial legible y sin defecto visual evidente. No se repitieron capturas propias de todos los estados.
- `ss -ltn 'sport = :5210'`: sin listener al terminar.

## Skills

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | Sistema, bordes, copy, teclado y capturas | Jerarquía inicial clara en ambos anchos; no se aplican reglas de landing. |
| Impeccable | context, craft-floor, audit, critique A/B y detect --json | Detector `[]`; auditoría cualitativa: accesibilidad 3/4, rendimiento 3/4, tema 3/4, responsive 3/4, integridad 2/4 por bloqueante. |
| Emil / review-animations | Checklist y STANDARDS | Sin animación propia que ajustar; interacción drag y progreso revisados. |

- Corregido: ninguno (rol reviewer). Descartado: cambiar identidad o agregar animación, por DESIGN.md. Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

- Cierre: 2026-12-02 05:11 CST (America/Mexico_City) · Estado: hecho · Bloqueo operativo: ninguno.
- Pendientes sin commit: este checkpoint y dos capturas propias. Siguiente acción: coordinador verificar el bloqueante y solicitar corrección.
