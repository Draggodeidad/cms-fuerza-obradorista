# ADR-0033 — Respaldo de D1 cifrado con `age` en artifacts de GitHub y con token propio

- Estado: aceptada
- Fecha: 2026-11-29
- Decidida por: usuario (spec 002, U-3, U-7 y U-10)
- Fuentes: `PROYECTO.md` §18.2 · ADR-0029 · Cloudflare *Debug D1* (export requiere D1 Write) · `specs/002-despliegue-cloudflare/{spec,plan}.md`

## Contexto
ADR-0029 dejó pendiente dónde guardar las exportaciones y dónde vive la clave de
cifrado, y pedía un token de solo lectura. `wrangler d1 export` necesita D1 Write,
porque bloquea la base mientras exporta.

## Decisión
- El workflow `backup-d1.yml` corre semanalmente (domingo de madrugada en México) y a mano. Hace `wrangler d1 export --remote`, cifra con `age` a la clave pública de `docs/operacion/backup-recipient.txt` y sube **solo** el `.sql.age` como artifact con 90 días de retención. El SQL en claro no sale del runner y se borra al terminar.
- La clave privada la guarda el usuario, fuera del repo y de CI.
- El job usa el environment `backup` de GitHub, limitado a `main`, con su propio secreto `CLOUDFLARE_BACKUP_API_TOKEN`. Ese token tiene solo `Account / D1 / Edit`, sin Workers ni R2.
- La ejecución programada contra producción queda apagada hasta que el usuario active `BACKUP_PRODUCTION_ENABLED`.
- La copia de R2 con `rclone` sigue pendiente (U-7).

## Alternativas descartadas
- **Token D1 Read:** el export falla (error 10000).
- **Reusar el token de deploy:** si se filtra, también permite desplegar.
- **Bucket S3 externo o un repo privado:** requieren otra cuenta o hacen crecer el historial sin límite.

## Consecuencias
- Reemplaza en ADR-0029 el "token de solo lectura" y cierra su pendiente de almacenamiento.
- Un artifact expira a los 90 días. Con Time Travel (7 días en el plan gratuito, ADR-0034), lo que se puede recuperar va de una semana a 90 días atrás.
- El export interrumpe las consultas mientras dura; por eso corre de madrugada y se serializa con los deploys.

## Verificación
CA-9 y CA-10 de la spec 002.
