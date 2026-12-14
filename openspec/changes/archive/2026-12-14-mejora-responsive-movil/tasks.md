# Tasks

## 1. CSS responsive de cabecera

- [x] 1.1 Reorganizar `.top-bar` en ≤768 px (contacto apilado, botones envueltos) y verificar sin desbordamiento a 390 px
- [x] 1.2 Ajustar `.main-bar`, `.logo` y `.nav-actions` en móvil y verificar a 390 px y 768 px
- [x] 1.3 Confirmar que a 1280 px la cabecera conserva su fila horizontal

## 2. Menú móvil funcional

- [x] 2.1 Añadir `initMobileMenu()` en `frontend/app.js` con `aria-expanded` y cierre al pulsar un enlace
- [x] 2.2 Añadir `id`, `aria-label`, `aria-controls` y `aria-expanded` al botón y al menú en `frontend/index.html`
- [x] 2.3 Verificar en navegador que el botón abre/cierra el menú a 390 px

## 3. Cache busting y evidencias

- [x] 3.1 Subir la versión a `style.css?v=7` y `app.js?v=7` en los cinco HTML y comprobarlo con grep
- [x] 3.2 Guardar capturas antes/después a 390 px en `capturas/frontend/` y capturas de escritorio si aplica
- [x] 3.3 Validar el cambio con `openspec validate mejora-responsive-movil`
