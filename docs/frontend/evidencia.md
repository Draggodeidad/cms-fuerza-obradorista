# Evidencia del frontend MVP

La evidencia visual por tarea está en `specs/004-frontend-mvp/evidence/TNN/`; el checkpoint correspondiente registra sus pruebas. Las capturas T37 usan datos de demostración, incluidos los marcadores grises de fotos.

| Pantalla o componente | Tarea | Evidencia |
|---|---|---|
| Herramientas, sesión y shell | T02–T06 | [T02](../../specs/004-frontend-mvp/evidence/T02/) · [T03](../../specs/004-frontend-mvp/evidence/T03/) · [T04](../../specs/004-frontend-mvp/evidence/T04/) · [T05](../../specs/004-frontend-mvp/evidence/T05/) · [T06](../../specs/004-frontend-mvp/evidence/T06/) |
| Contenido y componentes compartidos | T07–T14 | [T07](../../specs/004-frontend-mvp/evidence/T07/) · [T08](../../specs/004-frontend-mvp/evidence/T08/) · [T09](../../specs/004-frontend-mvp/evidence/T09/) · [T10](../../specs/004-frontend-mvp/evidence/T10/) · [T11](../../specs/004-frontend-mvp/evidence/T11/) · [T12](../../specs/004-frontend-mvp/evidence/T12/) · [T13](../../specs/004-frontend-mvp/evidence/T13/) · [T14](../../specs/004-frontend-mvp/evidence/T14/) |
| P-01–P-15: panel | T15–T28 | [T15](../../specs/004-frontend-mvp/evidence/T15/) · [T16](../../specs/004-frontend-mvp/evidence/T16/) · [T17](../../specs/004-frontend-mvp/evidence/T17/) · [T18](../../specs/004-frontend-mvp/evidence/T18/) · [T19](../../specs/004-frontend-mvp/evidence/T19/) · [T20](../../specs/004-frontend-mvp/evidence/T20/) · [T21](../../specs/004-frontend-mvp/evidence/T21/) · [T22](../../specs/004-frontend-mvp/evidence/T22/) · [T23](../../specs/004-frontend-mvp/evidence/T23/) · [T24](../../specs/004-frontend-mvp/evidence/T24/) · [T25](../../specs/004-frontend-mvp/evidence/T25/) · [T26](../../specs/004-frontend-mvp/evidence/T26/) · [T27](../../specs/004-frontend-mvp/evidence/T27/) · [T28](../../specs/004-frontend-mvp/evidence/T28/) |
| S-01–S-06: sitio público | T29–T34 | [T29](../../specs/004-frontend-mvp/evidence/T29/) · [T30](../../specs/004-frontend-mvp/evidence/T30/) · [T31](../../specs/004-frontend-mvp/evidence/T31/) · [T32](../../specs/004-frontend-mvp/evidence/T32/) · [T33](../../specs/004-frontend-mvp/evidence/T33/) · [T34](../../specs/004-frontend-mvp/evidence/T34/) |
| Recorrido conjunto | T37 | [Capturas y Lighthouse](../../specs/004-frontend-mvp/evidence/T37/) · [checkpoint](../../specs/004-frontend-mvp/checkpoints/T37.md) · [auditoría provisional](../../specs/004-frontend-mvp/evidence/T37/auditoria.md) |
| Ajustes visuales | T45, T49 | [T45](../../specs/004-frontend-mvp/evidence/T45/) · [T49](../../specs/004-frontend-mvp/evidence/T49/) |

| Pantalla | Tarea | Prefijo de captura T37 |
|---|---|---|
| S-01 Inicio | T29 | `inicio` |
| S-02 Notas | T30 | `notas` |
| S-03 Nota | T31 | `nota` |
| S-04 Galería | T32 | `galeria` |
| S-05 Álbum y visor | T33 | `album` |
| S-06 Privacidad | T34 | `privacidad` |
| S-07 / S-08 Errores públicos | T06 | `publico-404` / `publico-error` |
| P-01 Inicio de sesión | T15 | `login` |
| P-02 Inicio | T18 | `panel` |
| P-03 Notas | T19 | `panel-notas` |
| P-04 Editor | T20 | `panel-nota-nueva` / `panel-nota` |
| P-05 Vista previa | T21 | `panel-vista-previa` |
| P-06 Álbumes | T22 | `panel-galeria` |
| P-07 Editor de álbum | T23 | `panel-album` |
| P-08 Medios | T24 | `panel-medios` |
| P-09 Redes | T25 | `panel-redes` |
| P-10 Sitio / P-12 Categorías | T26 | `panel-sitio` / `panel-categorias` |
| P-11 Usuarios | T27 | `panel-usuarios` |
| P-13 Bitácora | T28 | `panel-bitacora` |
| P-14 Cuenta | T17 | `panel-cuenta` |
| P-15 Cambio de contraseña | T16 | `contrasena` |
| Error y 404 del panel | T05 | `panel-error` / `panel-404` |

Las capturas T37 se llaman por pantalla y ancho (`inicio-375.jpg`, `inicio-1280.jpg`, etc.). Los feeds S-09–S-11 no tienen pantalla; la guía del panel está en [docs/guia-del-panel.md](../guia-del-panel.md).

## Criterios transversales

Las horas son CST (America/Mexico_City). Una comprobación parcial no acredita por sí sola el criterio completo.

| CA | Comando | Resultado | Hora |
|---|---|---|---|
| 43 | `scripts/frontend/check-tokens.sh` | Aprobado | 18:00 |
| 44 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-routes.e2e.ts t37-dialogs.e2e.ts --workers=1` | Acreditado con límites: axe en rutas y diálogos ensayados; D3/D4 no reaparecen en reposo (10/10 por caso). Diálogos restantes en checkpoint | 19:36 |
| 45 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-keyboard.e2e.ts --workers=1` | Flujos críticos aprobados; D5/D6: Escape en sesión expirada y conflicto no devuelve foco al control. Otros flujos no son exhaustivos | 23:32 |
| 46 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-reduced-routes.e2e.ts --workers=3` y casos adicionales | Acreditado con límites: 46 + 2 pruebas de reposo tras carga y primeros diálogos; no se cubre cada transición | 23:30 |
| 47 | `scripts/frontend/lighthouse.sh T37 / /notas /notas/actividad-demo-1-actualizada /galeria /galeria/album-demo-1 /aviso-de-privacidad` | Aprobado; categorías ≥92 | 18:05 |
| 48 | Lighthouse anterior; `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-inp.e2e.ts --workers=1` | LCP máximo 2436 ms, CLS 0; interacciones aprobadas; Event Timing omite duraciones inferiores a 16 ms | 18:05 |
| 49 | `node scripts/frontend/bundle-budget.mjs` | Aprobado; nota 1683 B gzip y álbum 58720 B gzip | 18:00 |
| 50 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-seo.e2e.ts --workers=1` | 12 aprobadas; presencia y URL de metadatos | 17:52 |
| 51 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-http.e2e.ts --workers=1` | Estados y navegación pública esencial sin JS aprobados en ambos tamaños | 19:23 |
| 52 | `pnpm test` (incluye `pnpm test:deploy`) | Aprobado | 18:21 |
| 53 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-routes.e2e.ts --workers=3`; `pnpm audit --prod --audit-level high` | CSP: rutas aprobadas; auditoría de dependencias falló; pendiente de T53 según coordinador | 18:19 |
| 54 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e critical/ --workers=1` | 8 aprobadas; edición verificada después. viewport móvil de red corregido y aprobado en la ejecución de 64 pruebas | 17:50 |
| 55 | `node scripts/frontend/check-guide.mjs` | 11 secciones y 8 imágenes válidas; revisión del coordinador pendiente | 18:00 |
| 56 | Revisión de `checkpoints/T37.md` | Skills registradas; auditoría conjunta y límites en evidencia T37 | — |
| 57 | `scripts/frontend/screenshots.sh T37 --check` | 52 capturas verificadas e inspeccionadas | 18:16 |

## Límites conocidos

El inventario detallado de pantallas, diálogos, acciones y estados no cubiertos está en [checkpoint T37](../../specs/004-frontend-mvp/checkpoints/T37.md). Las mediciones usan Chromium automatizado a 375 y 1280; no incluyen hardware físico ni otros navegadores. El detalle de imagen abierto directamente por URL no tiene disparador al cual devolver el foco. Los diálogos alternativos y todos los estados de transición no se han recorrido exhaustivamente. El host de navegador CUA no permitió la superposición interactiva de Impeccable; se usaron capturas y detector de URL. D5 y D6 impiden acreditar el retorno de foco de sesión expirada y conflicto; sus pruebas están aisladas como `fixme`.
