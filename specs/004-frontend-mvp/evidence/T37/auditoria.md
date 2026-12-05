# Auditoría conjunta de pantallas T37

⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

Revisión conjunta de 52 capturas a 375 y 1280 px, código y resultados Playwright. El contenido de demostración usa imágenes grises deliberadas. El host del navegador de CUA respondió «browser access host is unavailable», así que no se pudo inyectar ni visualizar la superposición de Impeccable; no se inició su live-server. Las puntuaciones reflejan esta evidencia y no certifican estados no examinados ni uso en hardware físico.

## Impeccable: auditoría técnica

| Dimensión | Puntuación provisional / 4 | Evidencia y límite |
|---|---:|---|
| Accesibilidad | 2 | Axe pasó en rutas y múltiples diálogos; D3 y D4 no se reproducen en reposo tras esperar el fin de la entrada (10 repeticiones cada uno); D5 y D6 afectan el retorno del foco en sesión expirada y conflicto. No se probaron exhaustivamente todos los flujos. |
| Rendimiento | 3 | Las seis medianas Lighthouse pasan; el álbum está cerca del límite LCP. No se midió hardware físico. |
| Tema y tokens | 4 | `check-tokens.sh` pasó. Modo oscuro se excluye por la decisión del proyecto. |
| Responsive | 3 | Se inspeccionaron capturas en dos anchos; faltan otros tamaños y gestos en dispositivos físicos. |
| Integridad | 3 | Dos superficies coherentes con el sistema editorial y de operación. `impeccable detect --json apps/web/src/routes apps/web/src/lib/components` devolvió `[]`; un detector de URL se ejecutó en cuatro vistas móviles, con los resultados descritos abajo. |
| **Total provisional** | **15/20** | Bueno dentro de los límites indicados; D5 y D6 requieren corrección. |

## Impeccable: crítica conjunta

La evaluación A se realizó antes del detector de código; ambas pasadas comparten contexto, por la prohibición de subagentes. El sitio público tiene una identidad editorial reconocible; el panel conserva una jerarquía más contenida y convierte las tablas en tarjetas en móvil. Los encabezados, botones y campos mantienen un patrón reconocible. Las capturas de errores del panel conservan una salida a Inicio, aunque deliberadamente prescinden del marco habitual.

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
| Recuperación ante errores | 3 | Errores públicos ofrecen retorno y reintento; no se provocaron todos los errores de cada operación. |
| Ayuda y documentación | 3 | Existe guía validada estructuralmente; revisión humana de contenido pendiente. |
| **Total provisional** | **30/40** | No extrapolar a estados no comprobados. |

La mayor carga visual observada está en listados largos y el editor de un álbum con muchas fotos; la paginación, los rótulos y el paso a tarjetas ayudan, pero no se ha realizado prueba con participantes ni dispositivo físico. D3 y D4 correspondían a mediciones durante la entrada y no se reprodujeron en reposo. D5 y D6 afectan el retorno de foco tras cerrar sesión expirada y conflicto. La propuesta P1 del checkpoint compara las dos acciones primarias de la pantalla 500 con la jerarquía de la 404. No se hicieron cambios de UI.

## Taste y Emil

Taste: se examinaron bordes, ritmo, sistema, copia y cabeceras; se descartan animaciones de entrada, paletas, fuentes nuevas y fotografías ajenas porque el proyecto prioriza `DESIGN.md` y el material real. Emil: el visor y un diálogo se comprobaron con movimiento reducido; Escape y devolución de foco se ensayaron en los diálogos seleccionados. Se mantiene la curva de salida especificada por `DESIGN.md` aunque la guía de Emil sugiera otra. En la muestra de diálogos, Escape y retorno del foco funcionaron. Faltan pruebas de interrupción y gestos en hardware físico.

## Hallazgos y prioridades

- **P1 · D5 · accesibilidad:** al cerrar sesión expirada con Escape, el foco cae en `body` en vez de volver a Guardar; reproducido en ambos tamaños. La aserción está aislada como `fixme`.
- **P1 · D6 · accesibilidad:** al cerrar el diálogo de conflicto con Escape, Guardar no recupera el foco; reproducido en ambos tamaños. La aserción está aislada como `fixme`.
- **D3/D4 descartados en reposo:** los contrastes medidos durante el fundido no reaparecieron en 10 repeticiones por caso tras esperar el reposo; se retiraron sus `fixme`.
- **P2 · D1 · integridad:** una portada falló al arrancar el servidor de desarrollo; se asignó a T54. No se reprodujo en preview de producción.
- **P3 · propuesta P1 · jerarquía:** en el 500 público las dos acciones tienen el mismo peso; se propone distinguir «Reintentar» de «Ir al inicio» si el coordinador lo acepta.
- **Dependencias · D2:** auditoría de producción falla por `cross-spawn`; T53 es dueña del arreglo.

**Alcance de evidencia:** 52 capturas y pruebas Chromium de 375 y 1280; no se dispone de mediciones en hardware real, verificación del detector visual ni validación de todos los estados y acciones por teclado. CA-44 y CA-46 se acreditan con los límites documentados. Se recomienda corregir D5/D6 y repetir los casos de foco antes de acreditar CA-45 plenamente. El detector de código no reportó hallazgos. El detector por URL a 375×812 examinó `/`, nota, álbum y login: cuatro avisos `cream-palette` se descartan porque `paper` es un token deliberado de `DESIGN.md`; un aviso de una palabra aislada («Mérida.») corresponde al texto de demostración de la nota y no prueba un defecto general. No se aplicaron cambios. La superposición interactiva no se inyectó porque el host CUA no estaba disponible; se utilizó el detector de URL como comprobación adicional, no como sustituto de todo el barrido del panel.

Questions skipped: encargo no interactivo.
