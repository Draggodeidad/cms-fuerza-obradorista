# Encargo T17 — reviewer (ronda 2)

- Feature: 004-frontend-mvp
- ID: T17 (P-14 Mi cuenta y alta de 2FA)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base de la ronda: `3c7d1ca` · HEAD a revisar: `f314b45`
- Rama: `feat/004-t17-account`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T17`
- Documentos: tu revisión anterior `specs/004-frontend-mvp/checkpoints/T17-review.md`, `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T17-implementer-cambios.md`, `DESIGN.md`, `apps/web/AGENTS.md`.
- Alcance de edición: solo `T17-review.md` (añade `## Ronda 2` con un heredoc entre comillas, sin borrar la ronda 1) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T17/review-2/`. Puerto 5217; ciérralo. No actives 2FA fuera de `editor-2fa`; si una corrida real se corta, `scripts/frontend/dev-env.sh T17 --reset`. No imprimas secretos, códigos ni contraseñas.

1. Verifica los tres cambios pedidos con el diff `3c7d1ca..f314b45`, las pruebas y las capturas:
   - errores asociados a su campo, con icono y foco;
   - columna alineada a la izquierda con la miga a 1280;
   - acciones del paso 2 separadas, con el enlace como botón de ≥ 44 px.
   Revisa también la nota sobre la regeneración del secreto en el checkpoint.
2. Corre `pnpm --filter @fo/web test`, `scripts/frontend/check-tokens.sh` y `FO_TASK=T17 pnpm --filter @fo/web test:e2e t17- --workers=2`.
3. Comprueba que los `id` de error no chocan si el mensaje cambia (los `aria-describedby` dependen de comparar el texto del error) y que un error distinto de contraseña o código (p. ej. 429 o red) sigue visible y anunciado.
4. Veredicto explícito: **aprobado** o **cambios**, con archivo:línea, reproducción y corrección. Mantén `## Skills`.

Termina todo antes de avisar: `hc send t6g "T17 reviewer hecho: specs/004-frontend-mvp/checkpoints/T17-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
