# CogniCare AI

Aplicación web de citas médicas con frontend estático, API Node.js/Express y PostgreSQL, desplegada en Render.

- **Web:** https://cognicare-leopsur-frontend.onrender.com
- **API:** https://cognicare-leopsur-backend.onrender.com/api

## Estructura

| Ruta | Contenido |
|---|---|
| `frontend/` | HTML, CSS y JavaScript |
| `backend/` | API Express y conexión PostgreSQL |
| `base_datos_cognicare.sql` | Esquema y datos de ejemplo |
| `render.yaml` | Despliegue en Render (base de datos, backend y frontend) |
| `.opencode/agents/` | Definiciones del sistema multiagente (orquestador + especialistas) |
| `.opencode/skills/` | Skills de OpenCode por agente |
| `openspec/` | Especificaciones principales y cambios archivados |
| `capturas/` | Evidencias por agente (orquestador, arquitectura, backend, frontend, testing) |

## Documentación del Proyecto 2

- `AGENTS.md` — contexto del proyecto y sistema multiagente (§6).
- `OPENSPEC.md` — qué es OpenSpec, instalación, configuración, estructura y flujo.
- `HERRAMIENTAS_IA.md` — agentes, skills, MCPs, plugins y flujos demostrados.
- `INFORME_PROYECTO_2.md` / `INFORME_PROYECTO_2_COGNICARE.pdf` — informe de la tarea.
- `PRESENTACION_PROYECTO_2.md` / `PRESENTACION_PROYECTO_2.pdf` — presentación para la exposición.

## Despliegue en Render

1. Sube el repositorio a GitHub.
2. En Render, crea un **Blueprint** desde el repositorio.
3. Render aplicará `render.yaml` y publicará los tres servicios.

Al arrancar, el backend ejecuta `init_db.js` y crea las tablas/datos iniciales si la base está vacía.

## Aviso

Proyecto didáctico. Las contraseñas se guardan con hash `scrypt` y las sesiones son opacas en memoria (se pierden al reiniciar el backend). No usar con datos personales reales.
