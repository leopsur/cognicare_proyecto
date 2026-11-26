# Proposal: tarjetas-citas-efecto-hover

## Why

Las tarjetas de la página de citas ya cambian el borde y la sombra al pasar el ratón (`frontend/style.css:952-955`), pero la interacción se siente plana: no hay ninguna señal visual pequeña y traslúcida que indique que la tarjeta es interactiva. Añadir ese detalle refuerza la usabilidad sin alterar la identidad corporativa ni la lógica de la aplicación.

## What Changes

- Añadir un detalle visual **pequeño y semitransparente** que aparece solo al pasar el ratón sobre `.especialidad-card` y `.medico-card` en `citas.html`, y sobre `.confirmada-card` en `cita-confirmada.html`.
- Construir el efecto con un pseudo-elemento dentro de cada tarjeta: capa reducida con color `rgba`, desenfoque suave y transición de opacidad usando la variable existente `--transition` (`0.3s ease`).
- Mantener los colores, bordes, estados `selected` y la estructura HTML actual; **no** cambiar el JavaScript ni el backend.
- Respetar `prefers-reduced-motion`: sin transición cuando el sistema la desactiva.
- Incrementar el cache busting de `style.css?v=6` a `style.css?v=7` en los cinco HTML, para que el navegador sirva el CSS nuevo.

## Capabilities

### New Capabilities

- `tarjetas-citas`: comportamiento visual de las tarjetas de citas al pasar el ratón, con un acento translúcido pequeño y reversible.

### Modified Capabilities

- Ninguna. No hay specs principales en el proyecto y el comportamiento funcional de las citas no cambia.

## Impact

- `frontend/style.css`: nueva regla de hover para `.especialidad-card`, `.medico-card` y `.confirmada-card`.
- `frontend/index.html`, `registro.html`, `login.html`, `citas.html` y `cita-confirmada.html`: actualizar la query string del CSS a `?v=7`.
- Sin cambios en `frontend/app.js`, `backend_ejemplo/`, `base_datos_cognicare.sql` ni `docker-compose.yml`.
- Verificación: recarga de `citas.html`, hover sobre una especialidad y un médico, hover sobre la tarjeta de confirmación y comprobación de que al retirar el ratón el efecto desaparece.
