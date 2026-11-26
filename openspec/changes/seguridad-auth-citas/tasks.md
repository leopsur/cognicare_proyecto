# Tasks

## 1. Configuración y secretos

- [ ] 1.1 Añadir `.gitignore` con `.env` y cambiar la contraseña de PostgreSQL en `docker-compose.yml` para leerse de entorno con valor por defecto de desarrollo; verificar con `git check-ignore .env` y `docker compose config` que el archivo real no queda versionado.
- [ ] 1.2 Eliminar `JWT_SECRET` de `docker-compose.yml` y `backend_ejemplo/.env.example`; verificar con `grep -R JWT_SECRET . --exclude-dir=.git` que no aparece.

## 2. Contraseñas con hash

- [ ] 2.1 Implementar en `backend_ejemplo/server.js` un helper de hash y verificación con `crypto.scrypt` + `timingSafeEqual` y formato `scrypt$sal$hash`; verificar que un registro devuelve `201` y que `contrasena_hash` consultada con el MCP `cognicare-db` empieza por `scrypt$`.
- [ ] 2.2 Actualizar `POST /api/login` para comparar con el helper; verificar que credenciales correctas devuelven `200` e incorrectas devuelven `401 Credenciales incorrectas`.

## 3. Sesiones en memoria y cierre de sesión

- [ ] 3.1 Generar un token con `crypto.randomBytes(32)` y guardarlo en un `Map` con `{ id_usuario, correo, exp }` de 2 horas, con borrado de entradas caducadas al acceder; verificar que `/api/login` devuelve un token distinto de `demo-token`.
- [ ] 3.2 Reescribir `requireAuth` para validar token y caducidad y exponer `req.usuario`; verificar que una petición sin token, con token falso o caducado responde `401` y que un token válido permite continuar.
- [ ] 3.3 Añadir `POST /api/logout` que borra la entrada del `Map` y actualizar `logout()` en `frontend/app.js` para llamarlo antes de limpiar `localStorage`; verificar que el token usado responde `401` después del logout.

## 4. Citas ligadas a la sesión

- [ ] 4.1 Cambiar `POST /api/citas` para tomar `id_usuario` de `req.usuario` e ignorar el valor del body; verificar enviando un `id_usuario` ajeno que la cita insertada pertenece al usuario autenticado.
- [ ] 4.2 Hacer que `GET /api/usuarios/:id/citas` responda `403` si `:id` no coincide con la sesión y añadir `GET /api/mis-citas` como alias; verificar `200` con el id propio, `403` con el ajeno y `200` en la ruta alias.
- [ ] 4.3 Actualizar `AGENTS.md`, `HERRAMIENTAS_IA.md` y el informe de la tarea para reflejar que `/api/login` devuelve token y que las citas usan la identidad de la sesión; verificar con `grep -R "demo-token" *.md` que ya no se describe como comportamiento vigente.

## 5. CORS y verificación integral

- [ ] 5.1 Sustituir `app.use(cors())` por una lista explícita de orígenes `http://localhost` y `http://127.0.0.1`; verificar que una petición con `Origin` externo no recibe `Access-Control-Allow-Origin`.
- [ ] 5.2 Ejecutar `docker compose down -v && docker compose up -d --build` y verificar en secuencia: registro `201`, login con token, creación de cita con id ajeno, historial propio `200`, historial ajeno `403`, logout `200` y token reutilizado `401`, con `docker compose ps` mostrando `db (healthy)`.

## Workflow follow-up

- Archivar el cambio OpenSpec después de revisar el resultado.
- Verificar el cambio archivado con `openspec list --specs`.
