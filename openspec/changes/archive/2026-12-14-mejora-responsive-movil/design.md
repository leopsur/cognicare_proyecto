# Design: mejora-responsive-movil

## Context

La cabecera principal (`frontend/index.html`) combina `.top-bar` (contacto + acceso) y `.main-bar` (logo + menú + botón hamburguesa). En ≤768 px, `.top-bar .container` ya pasaba a columna, pero `.top-left` seguía en fila con `gap: 1.5rem`, por lo que los textos se partían de forma irregular. Además, `.nav-menu` era `position: absolute` sin un handler que lo activara, y `.nav-actions` no tenía reglas propias.

## Goals / Non-Goals

**Goals:**

- Cabecera legible a 390 px sin scroll horizontal.
- Menú móvil funcional y accesible.
- Sin regresión visual en escritorio ni cambios de API.

**Non-Goals:**

- Nuevo framework CSS o librería de UI.
- Reestructurar el HTML de la cabecera más allá de atributos de accesibilidad.
- Tocar backend, SQL o despliegue.

## Decisions

1. **Apilar el contacto, no ocultarlo.** En ≤768 px, `.top-left` pasa a columna centrada con `gap` pequeño y `white-space: nowrap`. Alternativa descartada: ocultar teléfono/correo en móvil, porque son datos de contacto útiles y el problema era la distribución, no la cantidad.
2. **Menú absoluto anclado a `.main-bar`.** `.main-bar` ya es `position: sticky` (posicionada), así que el menú desplegable se ancla con `top: 100%` sin cambiar el flujo. Se añade `z-index` superior al de la barra para que tape el hero al abrirse.
3. **Toggle mínimo en JS vainilla.** `initMobileMenu()` en `frontend/app.js` alterna la clase `active`, mantiene `aria-expanded` sincronizado y cierra al pulsar un enlace. Alternativa descartada: checkbox CSS hack, menos accesible y más frágil.
4. **`.nav-actions` a ancho completo en móvil.** En `citas.html` el saludo y el botón de logout ocupan una segunda fila justificada, evitando que el logo y las acciones compitan en la misma línea.

## Risks / Trade-offs

- [La barra superior ocupa más alto en móvil] → Mitigación: tipografía y gaps reducidos; sigue siendo compacta.
- [El menú absoluto puede tapar contenido importante] → Mitigación: es el comportamiento esperado de un menú hamburguesa y se cierra al elegir destino.
- [Caché de CSS/JS antiguo en navegadores] → Mitigación: subir `?v=` en los cinco HTML.

## Migration Plan

Sin migración: cambio estático en `frontend/`. Despliegue: Render sirve el frontend estático; basta con publicar la nueva versión. Rollback: revertir los commits de `style.css`, `app.js` e `index.html`.
