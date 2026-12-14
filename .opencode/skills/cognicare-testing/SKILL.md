---
name: Testing y Seguridad CogniCare
description: Ejecutar pruebas E2E y de seguridad de CogniCare AI (registro, login, token, logout, aislamiento de citas, CORS y capturas de evidencia). Usar antes de entregar o al revisar un cambio de autenticación.
---

# Testing y Seguridad CogniCare

## 1. Arranque local

Con PostgreSQL disponible:

```bash
cd backend
npm install
DATABASE_URL=postgres://cognicare:cognicare123@localhost:5433/cognicare_citas node init_db.js
DATABASE_URL=postgres://cognicare:cognicare123@localhost:5433/cognicare_citas PORT=3000 node server.js
```

Sirve el frontend con `python3 -m http.server 8080 -d frontend`.

## 2. Pruebas de API con curl

1. Registro → `201` y sin `contrasena_hash` en la respuesta.
2. Login → `200` con `token` opaco.
3. `GET /api/mis-citas` sin token → `401`.
4. `POST /api/citas` con token → `201`; el `id_usuario` sale de la sesión, no del cuerpo.
5. Login con un segundo usuario y `GET /api/usuarios/<id-del-primero>/citas` → `403`.
6. `POST /api/logout` → `200`; reutilizar el token después → `401`.
7. Login con contraseña incorrecta → `401`.

## 3. Seguridad

- Contraseñas guardadas como `scrypt$<sal>$<hash>`; nunca en texto plano.
- Comparación con `crypto.timingSafeEqual`.
- Token aleatorio de al menos 32 bytes; sesiones con caducidad.
- CORS restringido a los orígenes configurados en `CORS_ORIGIN`.
- No imprimir tokens ni contraseñas en logs.

## 4. Capturas

Usa Chrome headless o Playwright para capturar la app y los resultados. Guarda las evidencias en `capturas/testing/` y anota fecha, URL y resultado. No inventes capturas: si una prueba no se ejecutó, indícalo.
