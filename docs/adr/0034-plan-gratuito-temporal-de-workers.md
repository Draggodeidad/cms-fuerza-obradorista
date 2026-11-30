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
- (2026-11-29, feature 003) Medición en staging: scrypt cuesta 125–346 ms en login, 2FA y cambio de contraseña. Con **un solo admin**, el usuario decide seguir en Free: es un exceso «infrecuente», que Cloudflare tolera. Las rutas frecuentes se optimizan (ADR-0035 y spec 003). **Se pasa a Paid** si los Workers Logs muestran 1102 de forma repetida.

## Alternativas descartadas
- **Workers Paid desde ahora:** pospuesto por decisión del usuario.

## Consecuencias
- Suspende temporalmente la parte de ADR-0004 que dice "Workers Paid en producción". Pasar a Paid es una decisión explícita futura y no requiere cambios de código.
