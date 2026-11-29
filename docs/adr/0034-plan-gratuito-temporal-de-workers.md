# ADR-0034 — Plan gratuito de Workers mientras no se decida pasar a Paid

- Estado: aceptada
- Fecha: 2026-11-29
- Decidida por: usuario (spec 002, U-2)
- Fuentes: `PROYECTO.md` §17 D-A8, §19 · ADR-0004

## Contexto
ADR-0004 y D-A8 recomiendan Workers Paid en producción. El plan aplica a toda la
cuenta, así que staging y producción comparten el mismo.

## Decisión
- La cuenta usa el plan **gratuito** por ahora, en staging y en producción.
- Riesgos aceptados: error 1102 si una petición pasa de 10 ms de CPU (scrypt en el login, SSR), y Time Travel de solo 7 días.
- No se rebajan el hash, la auth ni las pruebas para que quepan en el límite. Un 1102 se registra y se consulta al usuario.

## Alternativas descartadas
- **Workers Paid desde ahora:** pospuesto por decisión del usuario.

## Consecuencias
- Suspende temporalmente la parte de ADR-0004 que dice "Workers Paid en producción". Pasar a Paid es una decisión explícita futura y no requiere cambios de código.
