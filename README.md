# CogniCare AI

Aplicación web de citas médicas con frontend estático, API Node.js/Express y PostgreSQL.

## Estructura

| Ruta | Contenido |
|---|---|
| `frontend/` | HTML, CSS y JavaScript |
| `backend/` | API Express y conexión PostgreSQL |
| `base_datos_cognicare.sql` | Esquema y datos de ejemplo |
| `render.yaml` | Despliegue en Render (base de datos, backend y frontend) |

## Despliegue en Render

1. Sube el repositorio a GitHub.
2. En Render, crea un **Blueprint** desde el repositorio.
3. Render aplicará `render.yaml` y publicará los tres servicios.

Al arrancar, el backend ejecuta `init_db.js` y crea las tablas/datos iniciales si la base está vacía.

## Aviso

Proyecto didáctico: las contraseñas se guardan en texto plano y la autenticación es simulada. No usar con datos personales reales.
