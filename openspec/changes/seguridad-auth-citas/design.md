# Design: seguridad-auth-citas

## Context

El API está concentrado en `backend_ejemplo/server.js`, sin controladores ni router separado. El frontend guarda sesión en `localStorage` y ya envía `Authorization: Bearer ...` en `frontend/app.js:77`. No hay `npm` en el equipo anfitrión: las dependencias se instalan dentro de `node:18-alpine` mediante `backend_ejemplo/Dockerfile`, y cualquier cambio del backend exige `docker compose up -d --build`. `JWT_SECRET` está declarado en `docker-compose.yml` y `.env.example`, pero el código nunca lo usa. Ver `proposal.md` para la motivación y las specs para el comportamiento exigido.

## Goals / Non-Goals

**Goals:**
- Que la contraseña almacenada no sea reversible leyendo la BD.
- Que cada petición protegida tenga una identidad verificada por el servidor.
- Que las citas y su historial estén ligados al usuario de la sesión.
- Que el cierre de sesión invalide el token también en el servidor.
- Dejar la configuración de secretos y CORS coherente con el comportamiento real.

**Non-Goals:**
- JWT, refresh tokens ni cookies httpOnly en esta iteración.
- Soportar varias réplicas del backend compartiendo sesiones.
- Controlar disponibilidad real del médico ni evitar solapes de horario (otra mejora futura).
- Roles de administrador, verificación de correo ni notificaciones.

## Decisions

1. **Hash con `crypto.scrypt` nativo, no `bcrypt`.** `bcrypt` requiere compilación nativa y la imagen `node:18-alpine` no trae las herramientas; `bcryptjs` añadiría una dependencia. `scrypt` está en Node 18, permite sal aleatoria y comparación con `timingSafeEqual`. Formato elegido: `scrypt$<sal_hex>$<hash_hex>`, que cabe en `VARCHAR(255)`.
   - Alternativas: `bcryptjs` (más fácil de leer, pero nueva dependencia), `pbkdf2` (nativo, pero `scrypt` es más resistente a GPU).

2. **Sesiones opacas en un `Map` del proceso, no JWT.** El token se genera con `crypto.randomBytes(32).toString('hex')` y se guarda con `{ id_usuario, correo, exp }`. Caducidad de 2 horas, con borrado perezoso al acceder.
   - Alternativas: JWT firmado con `JWT_SECRET` (sin estado, pero no se puede invalidar antes de caducar sin lista de revocación), cookie httpOnly (mejor contra XSS, pero exige ajustar CORS con credenciales y cambiar el `fetch`).
   - Consecuencia aceptada: al reiniciar el backend las sesiones se pierden y hay que volver a entrar.

3. **La identidad sale de `req.usuario`, nunca del cliente.** `POST /api/citas` ignora `id_usuario` del body. El historial mantiene `GET /api/usuarios/:id/citas` pero compara `:id` con la sesión y responde `403` si no coincide; además se añade `GET /api/mis-citas` como alias sin parámetro.
   - Alternativa descartada: cambiar solo la ruta y romper el frontend actual. Mantener ambas evita tocar `app.js:402` y `:442`.

4. **`POST /api/logout` elimina la entrada del `Map`.** El frontend debe llamarlo antes de limpiar `localStorage` (`app.js:58-59`), o el token seguiría vivo en el servidor hasta caducar.

5. **CORS restringido.** Sustituir `app.use(cors())` por una lista explícita: `http://localhost` y `http://127.0.0.1`. No se habilitan credenciales entre orígenes porque el token viaja en la cabecera `Authorization`.

6. **Configuración sin secretos muertos.** Quitar `JWT_SECRET` de `docker-compose.yml` y `.env.example`. La contraseña de PostgreSQL pasa a leerse de variables de entorno con valor por defecto solo para desarrollo; añadir `.gitignore` que excluya `.env`.

7. **Frontend mínimo.** `setAuth` guarda el token devuelto por `/api/login` en vez de `data.token || 'demo-token'` (`app.js:213`). El resto del helper `api()` ya funciona con la cabecera Bearer.

## Risks / Trade-offs

- **[Pérdida de sesiones al reiniciar]** → Documentar en `AGENTS.md` que es esperado; el usuario vuelve a iniciar sesión.
- **[Token en `localStorage` expuesto a XSS]** → Caducidad corta (2 h) y logout explícito; se registra como deuda para una futura versión con cookies httpOnly.
- **[Crecimiento del Map]** → Borrado de entradas caducadas cada vez que se presenta un token.
- **[`scrypt` síncrono bloquea el event loop]** → Volumen de usuarios muy bajo en el aula; se acepta por simplicidad.
- **[Reset de BD borra datos]** → Ejecutar `down -v` solo tras confirmar; no se puede recuperar usuarios ni citas.

## Migration Plan

1. Confirmar con el usuario que se acepta perder los datos actuales de prueba.
2. `docker compose down -v` para vaciar `cognicare_data`.
3. Aplicar los cambios en `server.js`, `docker-compose.yml`, `.env.example` y `frontend/app.js`.
4. `docker compose up -d --build` (obligatorio: el backend no monta el código como volumen).
5. Verificación manual: registro → login con token → cita con `id_usuario` ajeno → historial propio (`200`) → historial ajeno (`403`) → logout → petición con el token usado (`401`).
6. Actualizar `AGENTS.md` y los documentos de la tarea para reflejar que `/api/login` ya devuelve token y que las citas usan la identidad de la sesión.

**Rollback:** revertir los archivos y reconstruir. Los datos borrados por `down -v` no se pueden restaurar; por eso el paso 1 es explícito.
