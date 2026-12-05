# Auditoría conjunta de pantallas T37

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

Revisión conjunta de 52 capturas a 375 y 1280 px, código y resultados Playwright. El contenido de demostración usa imágenes grises deliberadas. El host del navegador de CUA respondió «browser access host is unavailable», así que no se pudo inyectar ni visualizar la superposición de Impeccable; no se inició su live-server. El examen de todos los diálogos y estados permanece pendiente; las puntuaciones son provisionales y no certifican todo WCAG.

## Impeccable: auditoría técnica

| Dimensión | Puntuación provisional / 4 | Evidencia y límite |
|---|---:|---|
| Accesibilidad | 3 | Axe pasó en rutas y múltiples diálogos; D3 es un contraste intermitente de 4.46:1 en «Insertar publicación» móvil. Faltan diálogos y flujos. |
| Rendimiento | 3 | Las seis medianas Lighthouse pasan; el álbum está cerca del límite LCP. No se midió hardware físico. |
| Tema y tokens | 4 | `check-tokens.sh` pasó. Modo oscuro se excluye por la decisión del proyecto. |
| Responsive | 3 | Se inspeccionaron capturas en dos anchos; faltan otros tamaños y gestos en dispositivos físicos. |
| Integridad | 3 | Dos superficies coherentes con el sistema editorial y de operación. `impeccable detect --json apps/web/src/routes apps/web/src/lib/components` devolvió `[]`; el detector visual queda pendiente. |
| **Total provisional** | **16/20** | Bueno dentro de los límites indicados. |

## Impeccable: crítica conjunta

El sitio público tiene una identidad editorial reconocible; el panel conserva una jerarquía más contenida y convierte las tablas en tarjetas en móvil. Los encabezados, botones y campos mantienen un patrón reconocible. Las capturas de errores del panel conservan una salida a Inicio, aunque deliberadamente prescinden del marco habitual.

| Heurística de Nielsen | Provisional / 4 | Base observada |
|---|---:|---|
| Visibilidad del estado | 3 | Hay estados y etiquetas visibles; no se recorrieron todas las esperas. |
| Correspondencia con el mundo real | 3 | Etiquetas en español y lenguaje editorial; queda pendiente revisar todos los mensajes. |
| Control y libertad | 3 | Escape y retorno de foco funcionan en los diálogos ensayados. |
| Consistencia y estándares | 3 | Sistema visual coherente; P1 propone jerarquizar las acciones del error público. |
| Prevención de errores | 3 | Confirmaciones destructivas y requisitos visibles en pruebas existentes; no se revisaron todos los casos. |
| Reconocimiento antes que recuerdo | 3 | Navegación y campos rotulados; falta auditar todas las rutas secundarias. |
| Flexibilidad y eficiencia | 3 | Filtros y teclado presentes; falta un recorrido completo solo con teclado. |
| Diseño estético y minimalista | 3 | Jerarquía editorial y panel contenido en ambas anchuras. |
| Recuperación ante errores | 3 | Errores públicos ofrecen retorno y reintento; faltan errores de cada operación. |
| Ayuda y documentación | 3 | Existe guía validada estructuralmente; revisión humana de contenido pendiente. |
| **Total provisional** | **30/40** | No extrapolar a estados no comprobados. |

La mayor carga visual observada está en listados largos y el editor de un álbum con muchas fotos; la paginación, los rótulos y el paso a tarjetas ayudan, pero no se ha realizado prueba con participantes ni dispositivo físico. D3 requiere resolver el contraste intermitente del diálogo móvil antes de acreditar CA-44. La propuesta P1 del checkpoint compara las dos acciones primarias de la pantalla 500 con la jerarquía de la 404. No se hicieron cambios de UI.

## Taste y Emil

Taste: se examinaron bordes, ritmo, sistema, copia y cabeceras; se descartan animaciones de entrada, paletas, fuentes nuevas y fotografías ajenas porque el proyecto prioriza `DESIGN.md` y el material real. Emil: el visor y un diálogo se comprobaron con movimiento reducido; Escape y devolución de foco se ensayaron en los diálogos seleccionados. Se mantiene la curva de salida especificada por `DESIGN.md` aunque la guía de Emil sugiera otra. Falta revisar interrupción y gestos en hardware físico.

Questions skipped: encargo no interactivo.
