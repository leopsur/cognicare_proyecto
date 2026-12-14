# Proposal: mejora-responsive-movil

## Why

En pantallas móviles la barra superior de CogniCare AI se amontona: ubicación, teléfono, correo y botones comparten espacio sin una jerarquía clara, y el menú principal no se abre porque el botón hamburguesa no tenía comportamiento. Esto afecta a la navegación básica desde el móvil, el contexto principal de uso de la aplicación.

## What Changes

- Reorganizar `.top-bar` en pantallas ≤768 px con información de contacto apilada, tipografía menor y botones envueltos sin desbordar.
- Hacer funcional el menú móvil: `#mobile-toggle` alterna `.nav-menu.active`, actualiza `aria-expanded` y cierra el menú al elegir un enlace.
- Ajustar `.main-bar`, `.logo`, `.nav-actions` y cabeceras secundarias para que ningún elemento se corte en 390 px.
- Añadir atributos de accesibilidad al botón y al menú (`aria-label`, `aria-controls`, `aria-expanded`, `id`).
- Subir el cache busting (`style.css?v=7`, `app.js?v=7`) en los cinco HTML.

## Capabilities

### New Capabilities

- `navegacion-responsive`: comportamiento observable de la cabecera y el menú en pantallas móviles y de escritorio.

### Modified Capabilities

- Ninguna. No cambia el contrato del API ni la lógica de negocio.

## Impact

- `frontend/style.css`: reglas responsive de cabecera y menú.
- `frontend/app.js`: inicialización del menú móvil.
- `frontend/index.html`: accesibilidad del botón y del menú; resto de HTML solo por la versión de caché.
- Sin cambios en backend, base de datos ni `render.yaml` atribuibles a este cambio.

## Fuera de alcance

- Rediseño general de la web o cambios de contenido.
- Menús desplegables anidados, buscador o navegación por gestos.
- Cambios en autenticación, citas o despliegue.
