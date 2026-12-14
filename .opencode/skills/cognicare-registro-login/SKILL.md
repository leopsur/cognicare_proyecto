---
name: Registro y login CogniCare
description: Diagnosticar y corregir fallos de registro e inicio de sesión en CogniCare AI (campos obligatorios, respuestas del API, token del frontend y caché del navegador). Usar cuando el formulario de registro no envía, el login no entra o aparece "faltan campos obligatorios".
---

# Registro y login CogniCare

La fuente de verdad es `backend/server.js`; el frontend es `frontend/app.js`, `registro.html` y `login.html`.

## 1. Campos reales del registro

Obligatorios: `nombre_completo`, `correo`, `contrasena`, `fecha_nacimiento`. Opcional: `telefono`.

**No reintroducir** `tipo_documento` ni `numero_documento`: estaban en documentación antigua y provocaban el error "faltan campos obligatorios". El esquema SQL sí conserva esas columnas, pero son opcionales y el API no las usa.

Respuestas del backend:

- Falta un campo → `400 { "error": "Faltan campos obligatorios" }`
- Correo repetido → `409 { "error": "El correo ya está registrado" }`
- Éxito → `201 { "mensaje": "Usuario registrado correctamente", "usuario": {...} }`

## 2. Probar el backend directamente

```bash
curl -s -X POST http://localhost:3000/api/registro \
  -H 'Content-Type: application/json' \
  -d '{"nombre_completo":"Prueba","correo":"prueba@test.com","contrasena":"123456","fecha_nacimiento":"2000-01-01"}'

curl -s -X POST http://localhost:3000/api/login \
  -H 'Content-Type: application/json' \
  -d '{"correo":"prueba@test.com","contrasena":"123456"}'
```

Si el `POST` funciona por curl pero no en el navegador, el problema es del frontend/caché, no del backend.

## 3. Login y token

`POST /api/login` devuelve `{ mensaje, token, usuario }`. El frontend guarda el token opaco real en `localStorage` (`app.js`, función `initLogin`); **nunca** debe inventar un `demo-token`. Claves usadas:

- `cognicare_token`
- `cognicare_user`
- `cognicare_cita_confirmada`

`requireAuth()` del backend valida el token contra el `Map` de sesiones del servidor y expone `req.usuario`; sin token válido devuelve `401`. La protección de `citas.html` en el cliente (`requireAuth()` en `app.js`) es solo la primera barrera: el aislamiento real lo hace el servidor con la identidad de la sesión.

## 4. Comprobación final en el navegador

Los HTML cargan `app.js?v=7` y `style.css?v=8` (actualiza estos números cuando cambies la versión). Si editaste `app.js`, sube el número de versión en los cinco HTML; si no, el navegador ejecutará el JavaScript antiguo y parecerá que el arreglo no funcionó. Verifica con Ctrl+Shift+R o en incógnito.

Tras registrarse, la app redirige a `login.html`; tras iniciar sesión, a `citas.html`.
