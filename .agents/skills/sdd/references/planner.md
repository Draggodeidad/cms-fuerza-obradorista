# Planner (Codex)

**Entrada:** `spec.md` de la feature, el código actual, `PROYECTO.md`, `database.sql`, `docs/constitution.md`.
**Salida:** `specs/NNN-slug/plan.md` (plantilla `specs/_templates/plan.md`) y tu checkpoint `checkpoints/PLAN.md`.

1. Checkpoint inicial (estado `en-curso`).
2. Lee la spec y el código relacionado. Anota en el checkpoint qué revisaste.
3. Escribe `plan.md`: contexto, diseño, decisiones (con la alternativa descartada), archivos, pruebas por cada `CA-n`, riesgos y **desglose propuesto**.
4. Desglose: tareas pequeñas (≤ 1 día), con dependencias y archivos previstos; marca cuáles son independientes (no comparten archivos).
5. Si la spec es ambigua o contradice la constitución, no inventes: escribe la pregunta en `plan.md` §Preguntas y en el checkpoint como bloqueo.
6. **No** edites `tasks.md`, código ni hagas commits. El coordinador revisa y comete.
7. Checkpoint final (`hecho` o `bloqueado`) e informe con `hc send`.
