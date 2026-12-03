# CogniCare AI

Proyecto educativo de citas médicas con frontend estático, API Node.js/Express y PostgreSQL.

## Ejecutar en local con Docker

```bash
docker compose up -d --build
```

- Web: <http://localhost>
- API: <http://localhost:3000/api/especialidades>

Guía detallada: [`LEVANTAR_DOCKER.md`](LEVANTAR_DOCKER.md).

## Publicar online

El repositorio está preparado para desplegarse sin depender de tu ordenador:

- **Render completo (recomendado):** PostgreSQL + backend + frontend con [`render.yaml`](render.yaml).
- **Vercel + Render:** frontend en Vercel con [`vercel.json`](vercel.json) y backend/Base de datos en Render.

Pasos completos: [`DESPLIEGUE_ONLINE.md`](DESPLIEGUE_ONLINE.md).

## Estructura

| Ruta | Contenido |
|---|---|
| `frontend/` | HTML, CSS y JavaScript sin framework |
| `backend_ejemplo/` | API Express y conexión PostgreSQL |
| `base_datos_cognicare.sql` | Esquema y datos de ejemplo |
| `docker-compose.yml` | PostgreSQL, backend y Nginx local |
| `render.yaml` | Blueprint de Render |
| `vercel.json` | Configuración del frontend en Vercel |
| `openspec/` | Cambio pendiente de seguridad de autenticación |

## Aviso

Es un proyecto didáctico. Las contraseñas se guardan en texto plano y la autenticación es simulada; no lo uses con datos personales reales sin implementar [`openspec/changes/seguridad-auth-citas/`](openspec/changes/seguridad-auth-citas/).
