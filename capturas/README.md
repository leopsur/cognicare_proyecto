# Registro de Evidencias y Capturas — Proyecto 2

Las capturas están separadas por agente. Las imágenes de terminal muestran la salida real de los comandos/sesiones ejecutados; las del frontend son capturas del navegador a 390 px y escritorio.

## orquestador/

- `01-flujo-a-seguridad-reparto.png` — Reparto del Flujo A (`seguridad-auth-citas`) a arquitectura, backend, frontend y testing, con IDs de sesión y correcciones derivadas.
- `02-flujo-b-responsive-reparto.png` — Reparto del Flujo B (`mejora-responsive-movil`) y resultado verificado.
- `03-uso-agents-md.png` — Demostración de uso de `AGENTS.md` (§6.7–§6.8): los cuatro especialistas aplican sus reglas con evidencia `archivo:línea`.

## arquitectura/

- `01-validacion-render.png` — Comprobaciones de `render.yaml`, arranque con `init_db`, health check, `DATABASE_URL`, `CORS_ORIGIN` y ausencia de `JWT_SECRET`/`backend_ejemplo` en runtime.

## backend/

- `01-pruebas-seguridad.png` — Suite E2E local: 21/21 PASS (registro, login con token opaco, 401 sin token/demo-token, aislamiento 403, logout y hashes `scrypt$…` en BD).

## frontend/

- `01-movil-antes.png` — Cabecera móvil antes del cambio: contacto y botones amontonados.
- `02-movil-despues.png` — Cabecera móvil después: contacto apilado y botones sin cortes.
- `03-menu-movil-abierto.png` — Menú hamburguesa abierto (`aria-expanded=true`).
- `04-citas-movil-despues.png` — Vista de citas en móvil con sesión real y logout visible.
- `05-escritorio-despues.png` — Escritorio 1280 px sin regresión (hamburguesa oculta).

## testing/

- `01-verificacion-estado-api.png` — API local 200, `/mis-citas` sin token 401, greps sin `demo-token`/`JWT_SECRET` y versiones de caché (la captura es de v7/v7; las actuales son `style.css?v=8` y `app.js?v=7`).
- `02-responsive-y-cache.png` — Playwright: overflow 0 px a 390/768 px, estado del menú y toggle oculto en escritorio.
