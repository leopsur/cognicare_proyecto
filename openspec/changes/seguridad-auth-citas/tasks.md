# Tasks

## 1. Configuración y secretos

- [x] 1.1 Añadir `.gitignore` con `.env`.
- [x] 1.2 Eliminar `JWT_SECRET` innecesario.

## 2. Contraseñas con hash

- [x] 2.1 Implementar helper scrypt en `backend/server.js`.
- [x] 2.2 Actualizar `POST /api/login`.

## 3. Sesiones en memoria y cierre de sesión

- [x] 3.1 Generar token opaco y Map de sesiones.
- [x] 3.2 Reescribir `requireAuth`.
- [x] 3.3 Añadir `POST /api/logout`.

## 4. Citas ligadas a la sesión

- [x] 4.1 Cambiar `POST /api/citas` para usar `req.usuario`.
- [x] 4.2 Asegurar control de acceso en historial de citas (`403` si no coincide).
- [x] 4.3 Actualizar `AGENTS.md` y documentación operativa.

## 5. Verificación integral

- [x] 5.1 Validar funcionamiento con el sistema multiagente y OpenSpec.
