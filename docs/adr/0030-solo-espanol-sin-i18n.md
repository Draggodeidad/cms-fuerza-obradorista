# ADR-0030 — Solo español (México), sin infraestructura de i18n

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-9)
- Fuentes: `PROYECTO.md` §2.4, §4, §16.1 · constitución I.6, IV.4

## Contexto

El público y el equipo son de México. Montar i18n sin necesidad agrega
complejidad a cada texto y a cada ruta.

## Decisión

- `lang="es-MX"`, fechas en formato local ("26 de noviembre de 2026") y zona `America/Mexico_City`. La BD guarda instantes en milisegundos UTC (ADR-0008); el formato se aplica al presentar.
- Los textos de la interfaz se centralizan en un archivo de constantes (en `packages/shared`) por si algún día se traduce. Los mensajes de error de la API van en español (ADR-0016).
- **El código va en inglés** (variables, tablas, endpoints de la API). **La UI y las URLs públicas van en español** (`/notas`, `/galeria`, `/aviso-de-privacidad`; `?pagina=`, `?categoria=`).
- No se instala ninguna librería de i18n.

## Alternativas descartadas

- **Librería de i18n desde el inicio (Paraglide, svelte-i18n):** costo sin beneficio con un solo idioma.

## Consecuencias

- Los slugs se generan a partir de títulos en español: `slugify` maneja acentos y ñ ("Asamblea en Tabasco" → `asamblea-en-tabasco`).
- Traducir más adelante exige extraer las constantes, pero no reescribir la lógica.
