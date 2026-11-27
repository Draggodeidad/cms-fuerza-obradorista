# ADR-0001 — Registrar las decisiones de arquitectura con ADR

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (constitución V.5)
- Fuentes: `docs/constitution.md` V.5 · `PROYECTO.md` §16.3, §17

## Contexto

Las decisiones del proyecto están repartidas entre `PROYECTO.md` §17, la
constitución y los planes de cada feature. Los workers Codex necesitan una
referencia estable y corta para cada decisión, y los reviewers necesitan saber
contra qué revisar. La constitución pide registrar las decisiones de
arquitectura como ADR en `docs/adr/`.

## Decisión

- Una decisión por archivo: `docs/adr/NNNN-slug.md`. Número de 4 dígitos consecutivo, que nunca se reutiliza. Formato: `docs/adr/_plantilla.md`.
- **Estados:**
  - `aceptada`: la confirmó el usuario, o se deriva directamente de una decisión confirmada de `PROYECTO.md` §17 o de la constitución.
  - `supuesto`: decisión reversible del coordinador, tomada para no bloquear trabajo. **Se aplica igual que una aceptada** hasta que el usuario la confirme (pasa a `aceptada`) o la rechace (se escribe un ADR nuevo que la reemplaza).
  - `reemplazada por ADR-NNNN` y `obsoleta`.
- Un ADR `aceptada` puede contener detalles marcados como *(supuesto S-n)*. Esos detalles siguen la regla de los supuestos.
- Un ADR aceptado no se reescribe: se reemplaza con uno nuevo y en el anterior solo cambia el campo *Estado*. Al confirmar un supuesto solo cambian *Estado* y *Decidida por*.
- **Quién:** el coordinador escribe y actualiza los ADR, y el índice `docs/adr/README.md`. Los workers no crean ni editan ADR. Si una tarea necesita una decisión de arquitectura que ningún ADR cubre, el worker para y la reporta como bloqueo.
- **Precedencia:** constitución > ADR `aceptada` > ADR `supuesto` > `plan.md` de la feature. Si un ADR contradice `PROYECTO.md`, manda `PROYECTO.md` (constitución), salvo que el ADR diga explícitamente qué sección reemplaza y el usuario lo haya aceptado; en ese caso `PROYECTO.md` se actualiza en el mismo cambio.
- Las decisiones de producto puras se quedan en `PROYECTO.md` §17. El índice indica cuáles son.

## Alternativas descartadas

- **Solo `PROYECTO.md` §17:** mezcla producto y arquitectura, y no tiene historial de reemplazos.
- **Wiki o documento fuera del repo:** los workers no lo leen y no queda versionado con el código.

## Consecuencias

- Los reviewers revisan cada diff contra los ADR vigentes (`.agents/skills/sdd/references/reviewer.md`).
- Los supuestos quedan visibles en el índice para que el usuario los confirme.
