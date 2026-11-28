# T09 — Checkpoint de reviewer (re-revisión H1/H3)

- Fecha: 2026-11-28 12:00 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T09
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t09-media`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T09`
- Commit base: `7d4604bda9fe00a17197b582ffd539b5c1b4ddf6`
- Último commit: `d82f8862825fa5bc2be9bfbc02ba85971c87d00f`
- Terminal Herdr: `t30` · Sesión Codex: `01a2234e-6048-70a0-8de6-3ada3300feae` · Concord: `codex:f34ec42f`

## Avance

- [x] Encargo, AGENTS, rol reviewer, skills SDD/fechas, constitución, workflow e índice ADR leídos; pwd y rama coinciden.
- [x] Árbol inicialmente limpio; revisión r1 y checkpoint/encargo del implementer leídos.
- [x] Concord registrado; coincidencias solo de directorio con checkpoints de otros IDs, sin archivos compartidos.
- [x] Revisar correcciones `c80a987..HEAD`, CA-11, plan y ADR aplicables.
- [x] Ejecutar instalación congelada, suite y sondas independientes H1/H3.

## Archivos pendientes (sin commit)

- Únicamente este checkpoint; sin cambios de código, commits ni push.

## Pruebas

| Comando | Resultado | Hora |
|---------|-----------|------|
| pwd; git rev-parse --abbrev-ref HEAD; git status --short | OK; worktree/rama del encargo, árbol limpio | 2026-11-28 11:58 CST (America/Mexico_City) |

## Hallazgos

Sin hallazgos nuevos en la re-revisión acotada.

- **H1 resuelto:** `packages/server/src/modules/media/images.ts:207` exige cabecera y dimensiones positivas antes de aceptar cada archivo; `service.ts:66` inspecciona ambas partes. Se repitieron las cinco sondas originales (incluido JPEG + SVG con atributo onload) en imagen y miniatura, con/sin dimensiones del cliente: 20 respuestas 415, sin mutaciones D1/R2. Los cuatro formatos con cabeceras mínimas completas se aceptan en ambas partes; ocho subidas verifican dimensiones 321×123, incluso ante width=999/height=888 del cliente.
- **Recorridos acotados:** `images.ts:48` y `:111` no tienen avance de longitud cero ni lecturas multibyte fuera del arreglo. JPEG usa uint16 y cotas antes de campos SOF; AVIF usa uint32, límites por caja y profundidad fija meta/iprp/ipco/ispe. 140 sondas cubren truncamientos, tamaños 0/1, enormes, patrones de signo, cadenas de FF y marcadores TEM; todas fallan con UNSUPPORTED_MEDIA_TYPE, sin RangeError ni bucle.
- **H3 resuelto:** `packages/server/src/modules/media/service.ts:150` espera R2 antes de eliminar la fila. Sondas HTTP independientes con fallos simulados total/parcial comprueban fila presente durante la llamada R2 y tras 500, ausencia de auditoría delete en ese fallo, retry 204, ambos objetos/fila ausentes y una sola auditoría delete.
- **Revisión general:** alcance de correcciones conforme; no se tocaron public-*, dependencias/configuración ni firma de getMediaByIds. Capas y dependencias por parámetro conservadas; rutas validadas con Zod y requireRole por endpoint; matriz sin sesión/editor/admin/2FA pasa. Sin any en producción revisada, sin secretos observados en el diff/checkpoints/commits, autor y committer del usuario en todos los commits, Conventional Commits y sin Co-authored-by.
- **H2 excluido:** descartado expresamente por el coordinador para T09; no se reabre ni se cuenta en el veredicto. La decisión transversal sigue a cargo del coordinador.

Límite de verificación: las imágenes de prueba son cabeceras mínimas generadas según el contrato de la tarjeta, sin decodificación completa. Se comprueban D1/R2 locales en Workers; los fallos R2 se inyectan. No se verificó despliegue remoto (fuera del encargo).

## Veredicto

**aprobado** para la re-revisión H1/H3 de `c80a987..d82f886`. Sin hallazgos pendientes dentro del alcance; H2 excluido por el coordinador. No se editó código ni se crearon commits.

## Bloqueo

ninguno

## Siguiente acción

Coordinador t1y: verificar este checkpoint y continuar con la integración SDD de T09 según §7. El árbol queda limpio salvo este checkpoint; sin push ni commits del reviewer.

## Registro de avance

- 2026-11-28 11:59 CST (America/Mexico_City): instalación congelada OK. Diff `c80a987..HEAD` limitado a images.ts, service.ts, fixtures.ts, media.test.ts, docs/api/media.md y T09.md. Historial completo: identidad autor/committer del usuario, Conventional Commits, sin Co-authored-by. El cambio previo de core/http.test.ts estaba autorizado en el encargo del implementer.
- Revisión estática H1: lecturas multibyte precedidas por cotas; JPEG avanza en marcadores/segmentos de longitud ≥2; AVIF avanza en cajas ≥8 y solo desciende por cuatro niveles fijos. Longitudes se leen sin signo; patrones de signo se interpretan como tamaños enormes y se rechazan por cota. Dimensiones del cliente ya no omiten inspección.
- Revisión estática H3: `await media.delete` precede a remove y auditoría. Pendiente confirmación dinámica independiente y suites.

## Anexo: sondas independientes sin editar código

El plugin Vite añade el siguiente bloque en memoria al test existente; no se crean pruebas en disco. Ejecutar desde el worktree:

```bash
pnpm --filter @fo/server exec node -e 'import("vitest/node").then(async({startVitest})=>{const {readFileSync}=await import("node:fs"); const probes=readFileSync("../../specs/001-api-mvp/checkpoints/T09-review.md","utf8").split("```javascript\n")[1].split("```")[0]; const ctx=await startVitest("test",["media"],{watch:false},{plugins:[{name:"review-r2-probes",enforce:"pre",transform(code,id){if(id.endsWith("/test/media/media.test.ts"))return code+"\n"+probes;}}]}); const failed=ctx.state.getFiles().some(f=>f.result?.state==="fail"); await ctx.close(); if(failed)process.exitCode=1;});'
```

```javascript
describe('reviewer independent H1/H3 recheck', () => {
  it('rejects all five original probes in both parts with and without dimensions', async () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>');
    const poly = new Uint8Array(3 + svg.length);
    poly.set([255,216,255]); poly.set(svg,3);
    const keys = (await env.MEDIA.list()).objects.map(o => o.key);
    const rows = await testDeps().db.select().from(media);
    let requests = 0;
    for (const [bytes,mime] of [
      [new Uint8Array([255,216,255]),'image/jpeg'],
      [png().slice(0,24),'image/png'],
      [webp().slice(0,20),'image/webp'],
      [avif().slice(0,20),'image/avif'],
      [poly,'image/jpeg'],
    ]) for (const part of ['image','thumbnail']) for (const supplied of [false,true]) {
      const body = uploadForm(); body.set(part,file(bytes,mime));
      if(supplied){body.set('width','1');body.set('height','1');}
      await errorCode(await upload(body),415,'UNSUPPORTED_MEDIA_TYPE'); requests++;
    }
    expect((await env.MEDIA.list()).objects.map(o => o.key)).toEqual(keys);
    expect(await testDeps().db.select().from(media)).toEqual(rows);
    console.log('REVIEW original probes:',requests,'HTTP 415; no D1/R2 writes');
  });
  it('accepts minimal headers for all four formats and ignores client dimensions in both parts', async () => {
    for (const format of formats) for(const supplied of [false,true]) {
      const bytes = format.mime === 'image/png' ? png(321,123)
        : format.mime === 'image/jpeg' ? jpeg(321,123)
        : format.mime === 'image/webp' ? webp('VP8X',321,123) : avif(false,321,123);
      const body = uploadForm(file(bytes,format.mime),file(bytes,format.mime));
      if(supplied){body.set('width','999');body.set('height','888');}
      const response = await upload(body); expect(response.status).toBe(201);
      expect(await response.json()).toMatchObject({width:321,height:123,mimeType:format.mime});
    }
    console.log('REVIEW valid headers: 8 HTTP 201; dimensions 321x123');
  });
  it('rejects truncated and manipulated JPEG/AVIF lengths without range errors', async () => {
    let rejected = 0;
    const reject = async (bytes,mime) => {
      await expect(inspectImage(file(bytes,mime))).rejects.toMatchObject({code:'UNSUPPORTED_MEDIA_TYPE'}); rejected++;
    };
    for(const offset of [4,10]) for(const value of [0,1,2,7,0x7fff,0x8000,0xffff]) {
      const bytes=jpeg(); new DataView(bytes.buffer).setUint16(offset,value);
      await reject(bytes,'image/jpeg');
    }
    for(const offset of [0,20,32,40,48]) for(const value of [0,1,7,8,0x7fffffff,0x80000000,0xffffffff]) {
      const bytes=avif();new DataView(bytes.buffer).setUint32(offset,value);
      await reject(bytes,'image/avif');
    }
    for(let n=0;n<21;n++) await reject(jpeg().slice(0,n),'image/jpeg');
    for(let n=0;n<avif().length;n++) await reject(avif().slice(0,n),'image/avif');
    const fills=new Uint8Array(65536);fills.fill(255);fills[0]=255;fills[1]=216;
    await reject(fills,'image/jpeg');
    const tem=new Uint8Array(65536);tem.set([255,216]);for(let i=2;i<tem.length;i+=2)tem.set([255,1],i);
    await reject(tem,'image/jpeg');
    console.log('REVIEW malformed lengths/truncations:',rejected,'415 errors, no RangeError/hang');
  });
  for(const partial of [false,true]) it('preserves D1 during R2 delete and retries '+(partial?'partial':'total')+' failure', async () => {
    const item=await uploaded();const remove=env.MEDIA.delete.bind(env.MEDIA);
    const deletion=vi.spyOn(env.MEDIA,'delete').mockImplementationOnce(async () => {
      expect(await testDeps().db.select().from(media).where(eq(media.id,item.id))).toHaveLength(1);
      if(partial)await remove(item.r2Key);
      throw new Error('TEST_ONLY_REVIEW_R2_FAILURE');
    });
    try {
      await errorCode(await admin.request(`${base}/${item.id}`,{method:'DELETE'}),500,'INTERNAL_ERROR');
      expect(await testDeps().db.select().from(media).where(eq(media.id,item.id))).toHaveLength(1);
      expect(await env.MEDIA.head(item.thumbR2Key)).not.toBeNull();
      expect(Boolean(await env.MEDIA.head(item.r2Key))).toBe(!partial);
      const audits=await testDeps().db.select().from(auditLog).where(eq(auditLog.entityId,item.id));
      expect(audits.filter(a=>a.action==='delete')).toHaveLength(0);
    } finally {deletion.mockRestore();}
    expect((await admin.request(`${base}/${item.id}`,{method:'DELETE'})).status).toBe(204);
    expect(await testDeps().db.select().from(media).where(eq(media.id,item.id))).toHaveLength(0);
    expect(await env.MEDIA.head(item.r2Key)).toBeNull();expect(await env.MEDIA.head(item.thumbR2Key)).toBeNull();
    const audits=await testDeps().db.select().from(auditLog).where(eq(auditLog.entityId,item.id));
    expect(audits.filter(a=>a.action==='delete')).toHaveLength(1);
    console.log('REVIEW R2 retry:',partial?'partial':'total','500 -> 204; row retained until R2 success');
  });
});
```

- 2026-11-28 11:59 CST (America/Mexico_City): `pnpm --filter @fo/server test -- media` OK: 39/39. Suite completa y lint/typecheck en ejecución; sondas independientes listas en el anexo.

- 2026-11-28 12:00 CST (America/Mexico_City): suite completa servidor OK 116/116 (8 archivos); `pnpm lint && pnpm typecheck` OK (arquitectura/formato, TypeScript y Svelte sin errores/advertencias). Sondas independientes OK: 44/44 (39 existentes + 5 sondas), 20 solicitudes inválidas rechazadas, 8 válidas aceptadas, 140 inspecciones de longitudes/truncamientos rechazadas sin RangeError ni bucles; fallo R2 total/parcial conserva fila y retry termina 204.

## Verificaciones finales

Resultados constatados al cierre: 2026-11-28 12:00 CST (America/Mexico_City).

| Comando | Resultado |
|---------|-----------|
| pnpm install --frozen-lockfile | OK; dependencias/lockfile sin cambios |
| pnpm --filter @fo/server test -- media | OK: 39/39, 1 archivo |
| pnpm --filter @fo/server test | OK: 116/116, 8 archivos |
| pnpm lint && pnpm typecheck | OK: ESLint, capas, formato, TS; Svelte 0 errores/advertencias |
| Sondas independientes (comando del anexo) | OK: 44/44, incluidas 5 sondas propias |
| scripts/sdd/check.sh; git diff --check | OK |
| git status --short | Solo T09-review.md sin seguimiento |

- Estado final: hecho; bloqueo: ninguno. Único archivo escrito por esta sesión: `specs/001-api-mvp/checkpoints/T09-review.md`.
