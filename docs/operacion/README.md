# Operación del sitio

Estas guías parten de la raíz del repositorio. El usuario administra credenciales y aprobaciones; el coordinador registra la evidencia sin datos privados. CI es GitHub Actions. Un marcador entre `< >` se sustituye por el dato correspondiente, sin incluir los signos.

- [Preparación de cuentas y recursos](preparacion.md)
- [Despliegue, primer administrador y rollback](despliegue.md)
- [Respaldos cifrados](respaldos.md)
- [Restauración y ensayo](restauracion.md)

## Lista de estado por entorno

Marcar solo con evidencia en el checkpoint del coordinador o en el run correspondiente. Los nombres e ID no demuestran por sí solos que el servicio funcione.

| Comprobación                                                 | Staging        | Producción                        |
| ------------------------------------------------------------ | -------------- | --------------------------------- |
| D1 y R2 creados y bindings configurados                      | [ ]            | [ ] Solo con OK explícito         |
| Secretos del Worker cargados                                 | [ ]            | [ ]                               |
| Environment GitHub, protección, secretos y URL preparados    | [ ]            | [ ]                               |
| `DEPLOY_BASE_URL` por environment                            | [ ]            | [ ]                               |
| `PRODUCTION_READY` en el repositorio                         | No aplica      | [ ] Solo tras preparar producción |
| `BACKUP_PRODUCTION_ENABLED` en el repositorio                | No aplica      | [ ] Solo tras verificar respaldo  |
| Recipient público age incorporado y clave privada custodiada | [ ]            | [ ]                               |
| Primer admin creado después de migrar                        | [ ]            | [ ]                               |
| Primer deploy y smoke de CI verificados                      | [ ]            | [ ]                               |
| Respaldo descargado y descifrado verificado                  | [ ]            | [ ]                               |
| Ensayo de restauración                                       | [ ] En staging | [ ] Revisar evidencia de staging  |

D1 staging `fuerza-obradorista-staging` y R2 `fuerza-obradorista-media-staging` ya fueron creados; la D1 tiene ID público `2b8a47cd-52f8-4aed-bb99-431fce854d78`. Falta integrar sus datos reales en la configuración y confirmar el subdominio. Producción usa `fuerza-obradorista` y `fuerza-obradorista-media`; su creación requiere OK explícito.

## Pendientes

- U-6: la nota pública se verifica con el frontend cuando exista.
- U-7: R2 no tiene respaldo en este alcance; planear su copia por separado.
- Workers Paid sigue pendiente de decisión (ADR-0034). El plan gratuito limita CPU y Time Travel.
- Para el dominio completar [PROYECTO.md §18.3](../../PROYECTO.md): dominio y Worker, URLs y trusted origins, R2/media, retirar noindex y Disallow y enviar sitemap, caché, rate limiting y WAF, correo SPF/DKIM/DMARC y vistas previas sociales.
- El usuario debe ajustar la protección de rama al check requerido `CI / checks / checks` y verificarlo en un PR; no quitar protección para sortear el cambio.
