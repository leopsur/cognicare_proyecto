# AGENTS.md — CogniCare AI

Proyecto educativo: aplicación web de citas médicas con IA. Tres servicios via Docker Compose, sin build de frontend ni tests.

## Comandos clave

Desde la raíz del proyecto (`/home/alumnadotarde/Descargas/cognicare_proyecto`):

```bash
docker compose up -d --build      # Levantar todo (db + backend + frontend)
docker compose down -v            # Parar y borrar volúmenes de BD (necesario si cambia el SQL)
docker compose logs -f backend    # Ver logs del backend
docker compose ps                 # Verificar estado de contenedores
```

No se necesita root para Docker. Si no hay Docker instalado, pedírselo al profesor/admin del aula (eso sí requiere root, una sola vez).

## Servicios y puertos

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| db       | 5432   | PostgreSQL 15, inicializa tablas desde `base_datos_cognicare.sql` |
| backend  | 3000   | Node.js + Express, entrypoint `backend_ejemplo/server.js` |
| frontend | 80     | Nginx sirviendo archivos estáticos de `frontend/` (sin build) |

URLs principales:
- Web: `http://localhost`
- API: `http://localhost:3000/api`

## Backend (entrada real)

`backend_ejemplo/server.js` — única fuente de verdad del API.

Scripts:
- `npm start` — producción
- `npm run dev` — con nodemon

Rutas importantes:
- `POST /api/registro` — campos obligatorios: `nombre_completo`, `correo`, `contrasena`, `telefono`, `tipo_documento`, `numero_documento`. Devuelve `campos_faltantes` si falta alguno.
- `POST /api/login` — `correo` + `contrasena`. Token de sesión es `demo-token` (no hay JWT real).
- `POST /api/citas` — requiere `Authorization: Bearer <token>` (middleware `requireAuth` acepta cualquier token no vacío o `demo-token`).
- `GET /api/usuarios/:id/citas` — mismo middleware de auth.

## Base de datos

Esquema: `base_datos_cognicare.sql`. Se monta automáticamente en Postgres vía volumen en `docker-compose.yml` (línea 13). Si modificas el SQL, debes hacer `docker compose down -v` antes de volver a levantar, o los cambios no se aplican.

Contraseñas se guardan como texto plano (ejemplo educativo, no usar bcrypt).

## Frontend

Archivos estáticos en `frontend/`. Sin npm, sin build, sin framework de JS.

- `API_BASE = 'http://localhost:3000/api'` está hardcodeado en `frontend/app.js` (línea 7). Si el backend corre en otro puerto, editar ahí.
- No hay tests, no hay lint, no hay typecheck.

## Gotchas que un agente probablemente perdería

1. **No editar `docker-compose.yml` para cambiar puertos sin coordinar con `API_BASE` en `app.js`.**
2. **Cambiar el SQL requiere `down -v`** — el volumen `cognicare_data` persiste datos entre reinicios.
3. **El middleware de auth (`requireAuth`) acepta cualquier token no vacío** — no es producción, es ejemplo educativo.
4. **`npm install` solo hace falta en `backend_ejemplo/` si corres el backend fuera de Docker.** Dentro de Docker ya se instala via `Dockerfile`.
5. **No hay `package.json` en la raíz** ni scripts globales. Todo está en `backend_ejemplo/`.

## Archivos de referencia

- `LEVANTAR_DOCKER.md` — guía paso a paso para estudiantes (sin root).
- `PROPUESTA_COGNICARE_CITAS.md` — documento del proyecto (requerimientos de tarea.pdf).
- `HERRAMIENTAS_IA.md` — Skills, MCPs, Provider y Plugins requeridos.
- `arquitectura_sistema.md` — diagrama de capas.