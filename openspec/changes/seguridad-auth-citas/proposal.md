# Proposal: seguridad-auth-citas

## Why

El backend actual guarda contraseñas en texto plano en `contrasena_hash` y acepta cualquier cabecera `Bearer` no vacía como autenticación. Además, el frontend envía el `id_usuario` en el cuerpo de la cita y en la URL del historial, por lo que cualquier persona puede crear o consultar citas de otro paciente. Es una aplicación educativa, pero estas carencias impiden explicar y demostrar un flujo de acceso coherente.

## What Changes

- Guardar contraseñas como hash `scrypt$sal$hash` usando `crypto` nativo de Node, sin dependencias nuevas.
- Emitir un token aleatorio en `/api/login` y mantener las sesiones en un `Map` del servidor con expiración de 2 horas.
- Hacer que `requireAuth` valide token y caducidad, y exponga `req.usuario` a las rutas protegidas.
- **BREAKING** Crear y consultar citas usando la identidad de la sesión; el `id_usuario` del cuerpo y el `:id` de la URL dejan de ser la fuente de identidad.
- Añadir `POST /api/logout` para invalidar el token del servidor; el frontend dejará de inventar `demo-token`.
- Mantener `GET /api/usuarios/:id/citas` devolviendo `403` si el `:id` no coincide con la sesión, y añadir `GET /api/mis-citas` como alias sin parámetro.
- Restringir CORS a `http://localhost` y `http://127.0.0.1`.
- Quitar `JWT_SECRET` de `docker-compose.yml` y `.env.example` (no se usa con sesiones en memoria) y sacar la contraseña de la BD a variables de entorno.
- Reiniciar la base de datos con `docker compose down -v` antes de desplegar: las contraseñas existentes son texto plano y no se pueden convertir a hash sin la contraseña original.

## Capabilities

### New Capabilities

- `autenticacion`: registro con contraseña hasheada, inicio y cierre de sesión con tokens opacos en memoria, y verificación del token en las rutas protegidas.
- `citas`: creación y consulta del historial de citas usando la identidad de la sesión, con la ruta `/api/mis-citas` como alias del historial.

### Modified Capabilities

- Ninguna. El proyecto no tiene specs previas (`openspec list --specs` → *No specs found*).

## Impact

- `backend_ejemplo/server.js`: hash, sesiones, middleware, rutas de citas e historial, logout y CORS.
- `backend_ejemplo/.env.example` y `docker-compose.yml`: secretos y configuración muerta.
- `frontend/app.js`: usar el token devuelto por el servidor y llamar a `/api/logout`.
- `base_datos_cognicare.sql`: sin cambios; el valor de `contrasena_hash` pasa a contener el formato `scrypt$...`.
- Documentación operativa (`AGENTS.md`, `HERRAMIENTAS_IA.md`, informe de la tarea): actualizar el comportamiento real del login y de las citas.
- Dependencias: ninguna nueva. Arranque: `docker compose down -v && docker compose up -d --build`.
