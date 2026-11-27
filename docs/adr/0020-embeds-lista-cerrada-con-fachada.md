# ADR-0020 — Embeds de redes: lista cerrada y fachada de "clic para cargar"

- Estado: aceptada (patrones de URL en supuesto, S-10)
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-A6)
- Fuentes: `PROYECTO.md` §5.4, §13.3, §14, §21 · constitución III.4 · spec 001 S-10

## Contexto

Las notas necesitan videos y publicaciones de redes. El "código para insertar"
de cada red es HTML y JavaScript de terceros: un riesgo de XSS, entre 0.5 y
2 MB por embed, y rastreo del visitante.

## Decisión

- Solo 5 plataformas: YouTube, X, Facebook (publicaciones y videos), Instagram y TikTok.
- Nodo `embed` con `{ provider, id, url }`. **Nunca** se guarda el HTML de la red. El servidor extrae `provider` e `id` validando la URL con patrones Zod por plataforma, en un solo módulo con pruebas. Si la URL no coincide: "Esta URL no es de una plataforma permitida".
- El servidor genera la **fachada**: una tarjeta con la marca de la plataforma, el texto ("Ver publicación en X", "Ver video de YouTube"), un botón para reproducir y siempre el **enlace a la publicación original**. Para YouTube, la miniatura sale de `i.ytimg.com`.
- Al hacer clic se carga el contenido real: iframe de `www.youtube-nocookie.com`, Facebook, Instagram o TikTok, o el script de widgets de `platform.twitter.com` para X.
- El aviso de privacidad menciona que al pulsar "ver" se carga contenido de terceros. En el panel, el botón "Probar" carga el contenido real.
- *(Supuesto S-10)* Los enlaces cortos que solo se resuelven por red (`fb.watch`, `vm.tiktok.com`) se rechazan. De Facebook se aceptan URLs con el ID en la ruta (`/posts/`, `/videos/`, `/reel/`, `watch?v=`, `permalink.php?story_fbid=`).

## Alternativas descartadas

- **Guardar el HTML de oEmbed o el "código para insertar":** XSS y rastreo.
- **Cargar los embeds al abrir la página:** rendimiento y privacidad (§13.3).
- **Resolver oEmbed en el servidor:** llamadas de red al guardar, límites de tasa y dependencia de cada API.

## Consecuencias

- Si una red cambia su formato de URL, se actualiza un solo módulo (§21).
- Las notas públicas con embeds necesitan un poco de JS en el cliente para la fachada.
- La CSP solo abre los dominios de estas 5 plataformas (ADR-0026).

## Cómo revertir (S-10)

Agregar patrones en `@fo/shared/content/embeds` con sus pruebas.
