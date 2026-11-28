# T09 — Checkpoint de reviewer

- Fecha: 2026-11-28 11:49 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T09
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t09-media`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T09`
- Commit base: `7d4604bda9fe00a17197b582ffd539b5c1b4ddf6`
- Último commit: `c80a98751d3ad13b9cb2500e6fd19b0be4644e48`
- Terminal Herdr: `t2w` · Sesión Codex: `01a22340-05fc-7283-b430-d6299ef18752` · Concord: `codex:947c210e`

## Avance
- [x] Encargo, AGENTS, referencia reviewer, skills SDD/fechas, constitución, flujo SDD (§1/7/8), spec, plan, tarjeta T09 y ADR aplicables revisados.
- [x] Worktree/rama correctos; árbol inicialmente limpio. Concord registrado; coincidencias de directorio con T00/T07/T10 resueltas por checkpoints y worktrees distintos.
- [x] Diff `7d4604b..HEAD`: 10 archivos dentro del alcance ampliado; `core/http.test.ts` solo modifica el caso público autorizado. Sin binarios, sin cambios a public-*, sin cambios de firma de `getMediaByIds`.
- [x] Historial: tres commits Conventional Commits en español; autor/committer `Draggodeidad <antonioimanol7@gmail.com>`; sin `Co-authored-by`. Sin commits, push ni cambios de código por este reviewer.
- [x] Capas, requireRole por ruta, esquemas Zod, TypeScript sin any, fechas ISO/UUID, catálogo de errores y documentación de todas las rutas revisados. Sin secretos detectados en el diff.
- [x] Pruebas del encargo y sondas adicionales ejecutadas; tres hallazgos reproducidos, detallados abajo.

## Archivos pendientes (sin commit)
- Únicamente `specs/001-api-mvp/checkpoints/T09-review.md` (este archivo, sin commit por instrucción del encargo).

## Pruebas
| Comando / sonda | Resultado | Hora local |
|----------------|-----------|------------|
| pwd; git rev-parse --abbrev-ref HEAD; git status --short | Worktree/rama correctos; árbol inicial limpio | 2026-11-28 11:42 CST (America/Mexico_City) |
| pnpm install --frozen-lockfile | OK; lockfile sin cambios | 2026-11-28 11:42 CST (America/Mexico_City) |
| pnpm --filter @fo/server test -- media | OK: 26/26, 1 archivo | 2026-11-28 11:42 CST (America/Mexico_City) |
| pnpm --filter @fo/server test | OK: 103/103, 8 archivos | 2026-11-28 11:43 CST (America/Mexico_City) |
| pnpm lint && pnpm typecheck | OK: ESLint, arquitectura y formato; todos los paquetes; Svelte 0 errores/advertencias | 2026-11-28 11:43 CST (America/Mexico_City) |
| tsx -e contra inspectImage | PNG declarado WebP, SVG real/falso y vacío rechazados; cabeceras truncadas/payload SVG con prefijo JPEG aceptados | 2026-11-28 11:43 CST (America/Mexico_City) |
| Hono real + dependencias controladas por tsx -e | Truncados/payload prefijado: POST 201 para imagen y miniatura; fallos de auditoría/R2 reproducidos | 2026-11-28 11:44 CST (America/Mexico_City) |
| Sonda de rutas públicas con Hono real + binding R2 controlado | `/media/../private/key` y `%2e%2e` → 404 sin tocar R2; `%2e%2e%2f` → 400 sin tocar R2; doble encoding → clave literal bajo `media/`; nunca se pide otro prefijo. `nosniff` presente | 2026-11-28 11:44 CST (America/Mexico_City) |
| Vitest con plugin Vite solo en memoria (comando abajo) | OK: 30/30 = 26 originales + 4 sondas. D1/R2 reales del entorno de pruebas; H1/H2/H3 confirmados. H3 inyecta únicamente el fallo de `media.delete` | 2026-11-28 11:47 CST (America/Mexico_City) |
| git diff --check; scripts/sdd/check.sh; git status --short | OK; estructura SDD completa; solo este checkpoint pendiente | 2026-11-28 11:48 CST (America/Mexico_City) |

Las sondas adicionales esperan el comportamiento defectuoso para demostrarlo: su verde **no** significa que el contrato esté satisfecho. El primer intento programático vía tsx falló antes de Vitest por resolución CJS/ESM (`ERR_PACKAGE_PATH_NOT_EXPORTED`); el intento con `--input-type=module` quedó sin resultados y fue terminado junto con su proceso de pruebas. El runner con import dinámico de Node terminó correctamente. No quedan procesos de esas sondas activos.

## Comprobaciones sin hallazgos

- Las seis rutas administrativas comprueban rol y tienen pruebas reales de anónimo/editor/admin, además de admin sin 2FA. DELETE exige admin; GET público funciona para todos.
- La lista MIME es cerrada; imagen y miniatura se inspeccionan antes del primer put. >5 MiB por archivo → 413. `bodyLimit` limita el multipart a 10 MiB + 64 KiB: comprueba Content-Length o cuenta el stream antes del parser; luego se comprueba File.size. Lectura de cabecera acotada a 64 KiB; R2 recibe Blob.
- Claves generadas por UUID y fecha del servidor; el nombre hostil del cliente solo se almacena como metadato. La prueba de fallo de inserción de media y la de fallo de auditoría create verifican compensación de fila/objetos.
- Entrega pública: clave siempre prefijada con `media/`, body stream, Content-Type guardado, ETag, immutable y nosniff por middleware global; 404 con envelope. No se verificó despliegue remoto (fuera del encargo).
- `usage` realiza solo lecturas de las nueve referencias (incluidos textos about/privacy y contenidos archivados), sin importar módulos ajenos. 409 contiene los usos; borrado normal elimina fila/ambos objetos y registra delete.
- Biblioteca paginada/con búsqueda, PATCH validado para altText/credit, auditoría create/update/delete en caminos exitosos y contrato de getMediaByIds conservado.
- API R2 contrastada con tipos instalados `@cloudflare/workers-types` 5.20261128.1 y documentación oficial: [Workers API R2](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/) y [Workers best practices](https://developers.cloudflare.com/workers/best-practices/). Blob en put, delete por arreglo y body stream son usos válidos. No se cambió configuración.

## Hallazgos

### H1 — bloqueante — Cabeceras incompletas y payload disfrazado se aceptan como imágenes

- **Archivo:línea:** `packages/server/src/modules/media/images.ts:30` (también :25, :38 y :149); `packages/server/test/media/media.test.ts:199` incluso espera 201 para un JPEG de tres bytes con dimensiones enviadas.
- **Qué falla:** la firma superficial basta para aprobar. Un JPEG `FF D8 FF` truncado, PNG de 24 bytes con IHDR incompleto, WebP de 20 bytes y AVIF solo ftyp pasan la inspección; también `FF D8 FF` seguido de texto SVG. Si el cliente manda width/height, el servicio ya no exige dimensiones detectadas y guarda esos bytes. La miniatura acepta los mismos casos independientemente. Incumple el rechazo de cabecera truncada/payload disfrazado solicitado, constitución III.5/CA-11. No se afirma ejecución de script ni XSS: el defecto demostrado es aceptar y publicar bytes inválidos bajo MIME permitido.
- **Reproducción:** con `file`/`uploadForm` del fixture, poner `new File([new Uint8Array([255,216,255])], 'bad.jpg', {type:'image/jpeg'})` en image y luego en thumbnail; añadir width='1', height='1'; POST como editor → **201**, ambos objetos presentes en R2. Sustituir por PNG.slice(0,24), WebP.slice(0,20), AVIF.slice(0,20) o prefijo JPEG + `<svg .../>` da también 201. Confirmado en Workers/D1/R2 con la primera sonda del anexo.
- **Corrección sugerida:** validar la integridad mínima de cabeceras, marcadores/cajas y longitudes obligatorias por formato antes de escribir, independientemente de las dimensiones del cliente; rechazar estos archivos con 415. Añadir regresiones para ambas partes y retirar el caso que canoniza el JPEG truncado como aceptable. No requiere decodificar/recodificar toda la imagen.

### H2 — bloqueante — PATCH y DELETE pueden dejar mutaciones definitivas sin auditoría

- **Archivo:línea:** `packages/server/src/modules/media/service.ts:130` y `:156`.
- **Qué falla:** la mutación D1 se confirma antes de insertar audit_log, sin atomicidad ni compensación. Si falla esa inserción, PATCH devuelve 500 pero conserva el nuevo altText; DELETE devuelve 500 con fila y ambos objetos ya borrados. No existe update/delete de auditoría y reintentar DELETE da 404. Vulnera constitución I.4 y ADR-0024 (acciones del panel auditables); upload sí tiene compensación equivalente y estos caminos no.
- **Reproducción:** crear un medio y un trigger de prueba `BEFORE INSERT ON audit_log WHEN NEW.entity_type='media' AND NEW.action='update'` que haga `RAISE(ABORT,'TEST_ONLY_audit_failure')`; PATCH altText → 500, valor cambiado en D1 y cero update audits. Repetir con action='delete' y DELETE admin → 500, fila/objetos ausentes, cero delete audits, retry 404. Los triggers se retiraron en finally; confirmado con D1/R2 reales por las dos sondas de auditoría del anexo.
- **Corrección sugerida:** hacer atómicas la mutación D1 y su registro (batch/operación transaccional admitida por D1) y coordinar los efectos R2 para que los fallos sean recuperables; añadir pruebas de fallos de auditoría para PATCH y DELETE. Si requiere ampliar helpers compartidos, solicitar ese alcance al coordinador.

### H3 — bloqueante — Un fallo de R2 elimina el único registro necesario para reintentar el borrado

- **Archivo:línea:** `packages/server/src/modules/media/service.ts:154`.
- **Qué falla:** primero se elimina la fila y después se intenta borrar R2. Si R2 rechaza la operación, ambos objetos quedan almacenados y accesibles en sus URLs públicas, pero el medio ya desapareció de la biblioteca. Un DELETE posterior termina en find/404 y nunca vuelve a intentar limpiar los objetos. Es un borrado incompleto sin recuperación por API, distinto del fallo de auditoría de H2.
- **Reproducción:** subir medio sin usos; llamar deleteMedia con deps reales de D1 y `media.delete` inyectado para lanzar `TEST_ONLY_R2_failure`. Resultado: error, fila ausente, ambos `env.MEDIA.head` presentes; DELETE admin normal al mismo ID → 404. Confirmado por la última sonda del anexo; el fallo R2 es simulado, persistencia/consulta D1 y existencia de objetos R2 son reales.
- **Corrección sugerida:** conservar la fila o al menos las claves en un estado recuperable hasta confirmar la limpieza R2; permitir reintentos idempotentes de esa limpieza, y coordinar después fila/auditoría con H2. Añadir regresión que haga fallar R2 una vez y confirme que reintentar completa el borrado.

## Veredicto

**cambios**. La suite exigida pasa, pero H1, H2 y H3 están reproducidos y deben resolverse antes de aprobar. No se modificó código ni se hicieron commits.

## Bloqueo

ninguno para la revisión; requiere correcciones del implementer antes de integrar.

## Siguiente acción

Coordinador t1y: verificar H1/H2/H3 con las sondas adjuntas y despachar correcciones T09 al implementer en la misma rama. Después repetir la suite del encargo y revisar los tres caminos de error.

## Anexo: reproducción sin editar código

Desde el worktree ejecutar:

```bash
pnpm --filter @fo/server exec node -e 'import("vitest/node").then(async({startVitest})=>{const {readFileSync}=await import("node:fs"); const probes=readFileSync("../../specs/001-api-mvp/checkpoints/T09-review.md","utf8").split("```javascript\n")[1].split("```")[0]; const ctx=await startVitest("test",["media"],{watch:false},{plugins:[{name:"review-probes-no-file-edits",enforce:"pre",transform(code,id){if(id.endsWith("/test/media/media.test.ts"))return code+"\n"+probes;}}]}); await ctx.close();});'
```

El plugin Vite añade el bloque siguiente en memoria al final del test existente; no escribe archivos. Cuatro pruebas esperan el comportamiento defectuoso observado para dar evidencia reproducible:

```javascript
describe('reviewer independent failure probes', () => {
  it('records truncated and spoofed headers accepted through real POST', async () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>');
    const poly = new Uint8Array(3 + svg.length);
    poly.set([255, 216, 255]); poly.set(svg, 3);
    for (const [name, image] of [
      ['JPEG3', file(new Uint8Array([255, 216, 255]), 'image/jpeg')],
      ['PNG24', file(png().slice(0, 24), 'image/png')],
      ['WebP20', file(webp().slice(0, 20), 'image/webp')],
      ['AVIF-ftyp', file(avif().slice(0, 20), 'image/avif')],
      ['JPEG-SVG', file(poly, 'image/jpeg')],
    ]) {
      for (const part of ['image', 'thumbnail']) {
        const body = uploadForm(); body.set(part, image);
        body.set('width', '1'); body.set('height', '1');
        const response = await upload(body); expect(response.status).toBe(201);
        const item = await response.json();
        expect(await env.MEDIA.head(item.r2Key)).not.toBeNull();
        expect(await env.MEDIA.head(item.thumbR2Key)).not.toBeNull();
        console.log('REVIEW header', name, part, response.status);
      }
    }
  });
  for (const action of ['update', 'delete']) {
    it('records mutation without audit on failed ' + action + ' audit insert', async () => {
      const item = await uploaded(); const db = testDeps().db;
      await env.DB.exec(`CREATE TRIGGER review_media_audit BEFORE INSERT ON audit_log WHEN NEW.entity_type = 'media' AND NEW.action = '${action}' BEGIN SELECT RAISE(ABORT, 'TEST_ONLY_audit_failure'); END`);
      try {
        const response = await (action === 'update'
          ? editor.request(`${base}/${item.id}`, patch({altText: 'review changed despite 500'}))
          : admin.request(`${base}/${item.id}`, {method: 'DELETE'}));
        expect(response.status).toBe(500);
        const rows = await db.select().from(media).where(eq(media.id, item.id));
        if (action === 'update') expect(rows[0].altText).toBe('review changed despite 500');
        else {
          expect(rows).toHaveLength(0);
          expect(await env.MEDIA.head(item.r2Key)).toBeNull();
          expect(await env.MEDIA.head(item.thumbR2Key)).toBeNull();
          const retry = await admin.request(`${base}/${item.id}`, {method: 'DELETE'});
          expect(retry.status).toBe(404);
        }
        const audits = await db.select().from(auditLog).where(eq(auditLog.entityId, item.id));
        expect(audits.filter(row => row.action === action)).toHaveLength(0);
        console.log('REVIEW audit failure', action, response.status, 'mutation persisted, no audit');
      } finally { await env.DB.exec('DROP TRIGGER review_media_audit'); }
    });
  }
  it('records lost cleanup retry after R2 deletion failure', async () => {
    const item = await uploaded();
    const {deleteMedia} = await import('../../src/modules/media/service');
    await expect(deleteMedia(testDeps({media: {delete: async () => {throw new Error('TEST_ONLY_R2_failure');}}}), admin.user, item.id)).rejects.toThrow('TEST_ONLY_R2_failure');
    expect(await testDeps().db.select().from(media).where(eq(media.id, item.id))).toHaveLength(0);
    expect(await env.MEDIA.head(item.r2Key)).not.toBeNull();
    expect(await env.MEDIA.head(item.thumbR2Key)).not.toBeNull();
    const retry = await admin.request(`${base}/${item.id}`, {method: 'DELETE'});
    expect(retry.status).toBe(404);
    console.log('REVIEW R2 failure: row absent, objects remain, retry', retry.status);
  });
});
```
