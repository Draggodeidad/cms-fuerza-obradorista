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

Las horas son CST (America/Mexico_City). Una comprobación parcial no acredita por sí sola el criterio completo. La ejecución de audit de T53 procede de su checkpoint, integrado en la raíz; las demás constan en el checkpoint T37.

| CA | Comando | Resultado | Hora |
|---|---|---|---|
| 43 | `scripts/frontend/check-tokens.sh` | correcto | 18:00 |
| 44 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-routes.e2e.ts --workers=3` | 42 aprobadas; axe en rutas | 18:19 |
| 44 | `t37-dialogs.e2e.ts --project=chromium-mobile --grep Insertar publicación del editor\|conflicto y sesión expirada --repeat-each=10 --workers=3` | 20 aprobadas en reposo; D3/D4 no se reproducen. Diálogos restantes en checkpoint | 19:36 |
| 44 | `FO_TASK=T59 pnpm --filter @fo/web test:e2e t59- --workers=3` | 214 aprobadas y 12 omitidas en T59; T61 corrige T59-D1 y reactiva las 4 aserciones axe. Otras 8 omisiones corresponden a superficies solo móviles | 00:33 |
| 44 | `FO_TASK=T61 pnpm --filter @fo/web test:e2e t59- t37-keyboard t20- --workers=3` | 272 aprobadas, 8 omitidas por superficies móviles; T59-D1 corregido y aserciones reactivadas | 01:06 |
| 45 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-keyboard.e2e.ts t37-http.e2e.ts --workers=3` | 30 aprobadas; flujos críticos, no exhaustivos | 19:28 |
| 45 | `FO_TASK=T56 pnpm --filter @fo/web test:e2e t37-dialogs t56- --workers=3` | 41 aprobadas, 1 omitida; D5/D6 resueltos y retorno de foco verificado también con 20 repeticiones en T56 | 00:14 |
| 46 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-reduced-routes.e2e.ts --workers=3` | 46 aprobadas; reposo tras carga y primeros diálogos | 19:37 |
| 46 | `FO_TASK=T59 pnpm --filter @fo/web test:e2e t59- --workers=3` | Apertura y cierre de superficies y navegación observados con `getAnimations()`, control positivo de transform 200 ms y verificación de opacity ≤120 ms; repetido en T61; inventario en checkpoint T59 | 00:33 |
| 47 | `scripts/frontend/lighthouse.sh T37 / /notas /notas/actividad-demo-1-actualizada /galeria /galeria/album-demo-1 /aviso-de-privacidad` | correcto: todas categorías ≥92 | 18:05 |
| 48 | `scripts/frontend/lighthouse.sh T37 / /notas /notas/actividad-demo-1-actualizada /galeria /galeria/album-demo-1 /aviso-de-privacidad` | LCP ≤2436 ms y CLS 0 | 18:05 |
| 48 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-inp t37-seo --workers=3` | 14 aprobadas: INP con interacción observada y SEO; Event Timing omite duraciones inferiores a 16 ms | 23:43 |
| 49 | `node scripts/frontend/bundle-budget.mjs` | correcto: nota 1683 B gzip, álbum 58720 B gzip | 18:00 |
| 50 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-inp t37-seo --workers=3` | 14 aprobadas: valores SEO, JSON-LD e imágenes donde existen | 23:43 |
| 51 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-http.e2e.ts --workers=1` | 4 aprobadas antes de agregar 500 | 17:53 |
| 51 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-http.e2e.ts --grep navegación pública esencial --workers=2` | 2 aprobadas; primer intento móvil falló por no abrir el menú, corregido | 19:23 |
| 52 | `pnpm test` | correcto (121 s), incluye `pnpm test:deploy` | 18:21 |
| 53 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-routes.e2e.ts --workers=3` | 42 aprobadas tras espera de datos; CSP comprobada | 18:19 |
| 53 | `pnpm audit --prod --audit-level high` | Aprobado en T53 (rc=0); corregido en T53, se confirma en la validación integrada. En la rama T37 la ejecución anterior falló | 19:06 |
| 54 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e critical/ --workers=1` | 8 aprobadas | 17:49 |
| 54 | `FO_TASK=T37 pnpm --filter @fo/web test:e2e critical/social.e2e.ts --workers=1` | 2 aprobadas tras agregar edición | 17:50 |
| 55 | `node scripts/frontend/check-guide.mjs` | correcta: 11 secciones, 8 imágenes | 18:00 |
| 56 | `impeccable detect --json --viewport 375x812` en inicio, nota, álbum y login | 4 avisos de paleta descartados por token `paper`; un aviso tipográfico en datos de demostración. Auditoría conjunta y límites en checkpoint | 19:17 |
| 57 | `scripts/frontend/screenshots.sh T37 --check` | 52 capturas verificadas tras regeneración | 18:16 |

## Límites conocidos

El inventario detallado de pantallas, diálogos, acciones y estados no cubiertos está en [checkpoint T37](../../specs/004-frontend-mvp/checkpoints/T37.md). Las mediciones usan Chromium automatizado a 375 y 1280; no incluyen hardware físico ni otros navegadores. El detalle de imagen abierto directamente por URL no tiene disparador al cual devolver el foco. T59 amplía el inventario y el barrido de diálogos, menús, selectores y transiciones: [checkpoint T59](../../specs/004-frontend-mvp/checkpoints/T59.md). T61 corrige T59-D1 y reactiva las cuatro aserciones axe de selectores desplazables. El muestreo por fotograma de T59 puede omitir animaciones más cortas que un cuadro. El cuadro de confirmación y las listas de selección nativas pertenecen al navegador y axe no puede inspeccionar su contenido; se comprueban el control HTML y la apertura y descarte del cuadro nativo. El host de navegador CUA no permitió la superposición interactiva de Impeccable; se usaron capturas y detector de URL. D5 y D6 quedaron resueltos en T56; sus pruebas de retorno de foco están activas.
