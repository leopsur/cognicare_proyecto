---
name: Arquitectura CogniCare
description: Validar el esquema PostgreSQL, la configuración de Render, las variables de entorno y la coherencia de OpenSpec en CogniCare AI. Usar antes de desplegar, al cambiar la base de datos o al revisar el blueprint render.yaml.
---

# Arquitectura CogniCare

Revisa estos puntos en orden y deja evidencia en el informe del agente.

## 1. Esquema y semilla

- `base_datos_cognicare.sql` debe definir `especialidades`, `medicos`, `usuarios`, `disponibilidad`, `citas`, `historial_citas` y `notificaciones`.
- `usuarios.contrasena_hash` debe tener longitud suficiente para `scrypt$<sal>$<hash>` (255 caracteres es correcto).
- La semilla debe ser idempotente: `backend/init_db.js` usa `ON CONFLICT DO NOTHING` o comprueba existencia.

## 2. Render

`render.yaml` debe contener:

- Una base PostgreSQL con `plan: free` y `databaseName: cognicare_citas`.
- Un servicio web Node con `buildCommand: cd backend && npm install --omit=dev`.
- Un `startCommand` que ejecute `init_db.js` antes de `server.js`.
- `healthCheckPath: /api/especialidades`.
- `DATABASE_URL` enlazada con `fromDatabase`.
- `CORS_ORIGIN` con la URL pública del frontend si se restringe CORS.

No debe quedar ninguna referencia a `vercel.json`, `.vercelignore` ni `backend_ejemplo/`.

## 3. Límites conocidos de Render

- El servicio gratuito se suspende tras 15 minutos sin tráfico y tarda aproximadamente un minuto en despertar.
- La base PostgreSQL gratuita caduca a los 30 días.
- Solo se permite una base gratuita por workspace y tiene 1 GB.

## 4. OpenSpec

Lee `openspec/changes/<cambio>/proposal.md`, `design.md` y `tasks.md`. Si una tarea marcada como hecha no coincide con el código, repórtalo como hallazgo de severidad alta.
