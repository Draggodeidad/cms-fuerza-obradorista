# Respaldos D1

El workflow **Respaldo D1** exporta y cifra en CI; el artifact contiene solo ciphertext y tiene retención de 90 días. El export bloquea la base durante su ejecución: elegir una ventana tranquila y esperar deploys; ambos se serializan por entorno. La copia semanal puede perder hasta una semana de cambios y depende de GitHub y de la custodia de la identidad privada.

El schedule semanal respalda producción solo si `BACKUP_PRODUCTION_ENABLED=true` en variables del repositorio. El usuario también puede ejecutar Actions → Respaldo D1 → Run workflow desde `main`, eligiendo staging o production; production manual exige `PRODUCTION_READY=true`. El job usa el environment `backup` y su token propio con D1 Edit (U-10), no el token de deploy. La clave privada nunca llega a CI; T08 debe incorporar el recipient público válido antes de ejecutar.

## Verificar una copia

Usuario, en su equipo, desde la raíz: en GitHub Actions abrir el run correcto, comprobar entorno, SHA y resultado, descargar el artifact cifrado a un directorio privado **fuera del repo**. Con age instalado, definir `age_identity_file` como ruta de la clave privada, `encrypted_backup_file` como ruta del archivo descargado y `restore_sql_file` como ruta de salida fuera del repo, en directorio privado. Descifrar:

```bash
age -d -i "$age_identity_file" -o "$restore_sql_file" "$encrypted_backup_file"
```

Comprobar que el descifrado termina bien y revisar que el SQL corresponde al entorno sin imprimir datos ni llevarlo al repo o logs. Eliminar el SQL claro al terminar y confirmar al coordinador solo run, entorno y resultado. Para una prueba integral de importación seguir [restauración](restauracion.md). Ni R2 ni secretos se respaldan; conservarlos por procedimientos separados. Un artifact subido sin prueba de descifrado no demuestra que pueda recuperarse.
