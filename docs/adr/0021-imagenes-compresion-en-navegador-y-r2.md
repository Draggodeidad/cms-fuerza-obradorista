# ADR-0021 — Imágenes: compresión en el navegador, R2 y entrega por el Worker

- Estado: aceptada (límite de 5 MB por archivo en supuesto, S-11)
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-6)
- Fuentes: `PROYECTO.md` §12, §14 (subidas), §21 · constitución III.5 · spec 001 S-11

## Contexto

Las fotos salen de celulares (5–15 MB, con EXIF y GPS). En Workers no conviene
redimensionar: cuesta CPU y no hay librerías nativas. Un archivo subido puede
traer un script disfrazado de imagen.

## Decisión

- **Navegador:**
  1. Valida el tipo (JPEG, PNG, WebP; HEIC si el navegador lo decodifica) y el tamaño original (≤ 25 MB).
  2. Redimensiona a un máximo de 1920 px de lado largo y recodifica a WebP con calidad ~0.82 (JPEG si no puede). Esto elimina el EXIF, incluido el GPS.
  3. Genera una miniatura de ~400 px y lee el ancho y el alto.
  4. Las subidas de álbum van de 3 en 3, con reintento por foto.
- **`POST /api/admin/media`** (multipart: imagen + miniatura + metadatos). El servidor:
  1. Valida sesión y rol.
  2. Valida tamaño (≤ 5 MB por archivo; S-11), MIME de lista cerrada (`image/webp`, `image/jpeg`, `image/png`, `image/avif`) y **magic bytes**. Nada de SVG.
  3. Genera las claves `media/AAAA/MM/<uuid>.<ext>` y `…_thumb.<ext>`, nunca con el nombre del usuario.
  4. Guarda en R2, inserta la fila y registra la auditoría.
  5. Si falla la BD, borra los objetos de R2.
- **Entrega:** `GET /media/*` desde el Worker, leyendo R2 por binding, con `Cache-Control: public, max-age=31536000, immutable`. Las claves son inmutables: una imagen nueva siempre tiene una clave nueva. Las URLs salen de `mediaUrl(key)`. Con dominio, `media.<dominio>` sirve directo (ADR-0005).
- **Texto alternativo:** obligatorio antes de publicar una nota o un álbum que use la imagen. Al subir se sugiere a partir del nombre del archivo, pero el editor debe confirmarlo.
- **HTML:** `srcset` con 400w y 1920w; `width` y `height` siempre declarados.

## Alternativas descartadas

- **Redimensionar en el servidor o con Cloudflare Images:** CPU en Workers o costo adicional.
- **Subir los originales:** almacenamiento, lentitud en redes móviles y fuga de GPS.
- **Subida directa a R2 con URL prefirmada:** el servidor no puede validar los magic bytes antes de guardar.

## Consecuencias

- Safari puede no codificar WebP: el servidor acepta JPEG también (§21).
- Sin los originales no se pueden generar otros tamaños después; se acepta.
- El borrado seguro depende de saber dónde se usa cada imagen (ADR-0022).
