---
name: Frontend CogniCare
description: Revisar y corregir la interfaz responsive de CogniCare AI, la sesión en localStorage, el logout, el menú móvil y el cache busting de los HTML. Usar cuando se toque style.css, app.js o cualquier página HTML.
---

# Frontend CogniCare

## 1. Sesión y API

- `API_BASE` en `frontend/app.js` usa `http://localhost:3000/api` en local y `https://cognicare-leopsur-backend.onrender.com/api` en producción.
- El login debe guardar el token real devuelto por `POST /api/login` (`cognicare_token`) y el usuario (`cognicare_user`).
- **No usar `demo-token` ni tokens inventados.**
- El logout debe llamar a `POST /api/logout` con `Authorization: Bearer <token>` y después limpiar `localStorage`.
- Las citas deben consultarse con `GET /api/mis-citas`; el cliente no decide el `id_usuario`.

## 2. Responsive

Comprueba al menos 390 px, 768 px y 1280 px.

- En móvil, `.top-bar` no debe amontonar ubicación, teléfono, correo y botones en una sola línea.
- `.main-bar` debe ser `position: relative` para que el menú desplegable `.nav-menu` se ancle correctamente.
- El botón `#mobile-toggle` debe alternar `.nav-menu.active` y actualizar `aria-expanded`.
- En `citas.html`, `.nav-actions` debe envolver o apilarse sin desbordar.
- Cierra el menú al pulsar un enlace.

## 3. Cache busting

Cada vez que cambies `app.js` o `style.css`, incrementa `?v=N` en los cinco HTML:

- `index.html`
- `login.html`
- `registro.html`
- `citas.html`
- `cita-confirmada.html`

## 4. Capturas

Sirve `frontend/` en local y toma capturas con Chrome headless o Playwright a 390 px y escritorio. Guarda las evidencias en `capturas/frontend/`.
