# Encargo T17 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T17 (P-14 Mi cuenta y alta de 2FA)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t17-account`
- HEAD de partida: `3c7d1ca`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T17`
- Revisión: `specs/004-frontend-mvp/checkpoints/T17-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T17-implementer.md`.
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **Errores asociados a su campo (bloqueante de la revisión).**
   - `cuenta/+page.svelte:307-314` (diálogo «Desactivar»): el error no tiene icono, `id`, `aria-describedby` ni `aria-invalid` en el campo.
   - `two-factor/enrollment.svelte`: contraseña del paso 1 y código del paso 3, igual.
   - Hazlo como ya lo hace el formulario de contraseña de la misma página (líneas 205-260): `id` estable, `aria-describedby` y `aria-invalid` condicionados al error, `CircleAlert` decorativo y foco al campo con error.
   - E2E: tras un `INVALID_PASSWORD` en desactivar y un `INVALID_CODE` en el alta, el campo tiene `aria-invalid="true"` y su descripción accesible contiene el mensaje.
2. **Columna alineada con el resto del panel.** `cuenta/+page.svelte:147` usa `mx-auto max-w-reading-max`. A 1280 el contenido empieza en x≈424, mientras la miga y el título de las otras pantallas (p. ej. Inicio) empiezan en x≈264-272: la página parece desplazada. Quita el centrado (`mx-auto`) y conserva el ancho de lectura alineado a la izquierda, como la miga. Captura a 1280 para comprobarlo.
3. **Acciones del paso 2.** En `qr-375.jpg`, «Copiar» y el enlace «Abrir en la app autenticadora» quedan pegados, sin separación.
   - Sepáralos con `gap-*`, en una fila que envuelva.
   - Da al enlace aspecto de botón secundario (`buttonVariants` de `ui/button`, variante de contorno), con ≥ 44 px de alto.
   - En móvil, ese enlace va primero, porque es la acción natural en el teléfono.
4. **Sugerencia del reviewer, no la implementes:** no hace falta una segunda alta real para comprobar que el secreto se regenera. Basta con anotar en el checkpoint que cada `enable` del servidor genera uno nuevo (cita `docs/api/auth.md` o el código del servidor) y que el componente descarta el anterior al cancelar.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T17 pnpm --filter @fo/web test:e2e t17- --workers=2 && scripts/frontend/screenshots.sh T17 && scripts/frontend/screenshots.sh T17 --check`
- `FO_TASK=T17 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Si una corrida real se corta tras activar 2FA: `scripts/frontend/dev-env.sh T17 --reset`. Nunca imprimas secretos, códigos ni contraseñas.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T17-review.md`.
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T17 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T17.md"`.
