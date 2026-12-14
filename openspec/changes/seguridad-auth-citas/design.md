# Design: seguridad-auth-citas

## Context

El API está concentrado en `backend/server.js`, sin controladores ni router separado. El frontend guarda sesión en `localStorage` y ya envía `Authorization: Bearer ...` en `frontend/app.js`. Ver `proposal.md` para la motivación y las specs para el comportamiento exigido.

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
- Controlar disponibilidad real del médico ni evitar solapes de horario.
- Roles de administrador, verificación de correo ni notificaciones.

## Decisions

1. **Hash con `crypto.scrypt` nativo, no `bcrypt`.** `bcrypt` requiere compilación nativa y `scrypt` está en Node 18, permite sal aleatoria y comparación con `timingSafeEqual`. Formato: `scrypt$<sal_hex>$<hash_hex>`.
2. **Sesiones opacas en un `Map` del proceso, no JWT.** Token generado con `crypto.randomBytes(32).toString('hex')` y caducidad de 2 horas.
3. **La identidad sale de `req.usuario`, nunca del cliente.** `POST /api/citas` ignora `id_usuario` del body. El historial compara `:id` con la sesión y responde `403` si no coincide.
4. **`POST /api/logout` elimina la entrada del `Map`.**
5. **CORS restringido** a orígenes autorizados.
6. **Configuración limpia** sin secretos muertos.
