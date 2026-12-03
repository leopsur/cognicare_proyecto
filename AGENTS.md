# AGENTS.md — CogniCare AI

Proyecto educativo de citas médicas. Tres servicios por Docker Compose (PostgreSQL, Express, Nginx). Sin build de frontend, sin tests, sin lint, sin typecheck, sin CI.

## Comandos (desde la raíz del proyecto)

```bash
docker compose up -d --build      # levantar todo; obligatorio tras editar backend_ejemplo/ o su Dockerfile
docker compose down -v            # parar y borrar el volumen de BD (usuarios y citas incluidos): obligatorio tras editar base_datos_cognicare.sql
docker compose logs -f backend
docker compose ps
curl http://localhost:3000/api/especialidades
```

- Docker no requiere root. Hay `node` v22 pero **no hay `npm`**: las dependencias se instalan en el contenedor (`npm install --production` en `backend_ejemplo/Dockerfile`). El flujo local del README (`cp .env.example .env`, `npm install`) no es usable; `docker-compose.yml` inyecta las variables.

## Arquitectura y entradas reales

- `backend_ejemplo/server.js` es la fuente de verdad del API: rutas y validaciones (sin controladores ni router separados). La conexión `pg` está centralizada en `backend_ejemplo/db.js` y la inicialización para hosting en `backend_ejemplo/init_db.js`. Dependencias en `backend_ejemplo/package.json`.
- `docker-compose.yml`: el backend hace `build: ./backend_ejemplo` y **no monta el código como volumen** → cualquier cambio en el backend exige `up -d --build` (un `restart` no lo aplica). El frontend sí es bind mount de `./frontend` en modo `:ro` → los cambios estáticos se ven al recargar, sin reconstruir.
- `db` (5432) tiene healthcheck y el backend espera `service_healthy`. `frontend` (80) sirve `frontend/` con Nginx. Web: `http://localhost`; API: `http://localhost:3000/api`.

## API (comportamiento real, verificado en server.js)

- `POST /api/registro`: obligatorios `nombre_completo`, `correo`, `contrasena`, `fecha_nacimiento`; `telefono` es opcional. Si falta algo → `400 { error: 'Faltan campos obligatorios' }`; correo repetido → `409`. La contraseña se guarda como texto plano en `contrasena_hash`.
- `POST /api/login`: `correo` + `contrasena` → `{ mensaje, usuario }`, **sin token**. El frontend inventa `demo-token` y lo guarda en localStorage (`app.js`).
- `POST /api/citas` y `GET /api/usuarios/:id/citas`: exigen `Authorization: Bearer <algo>`; `requireAuth` acepta cualquier token no vacío (no hay JWT real).
- `GET /api/especialidades` y `GET /api/medicos` (filtro opcional `?id_especialidad=`) son públicas.

## Frontend

- `frontend/` contiene 5 HTML (`index`, `registro`, `login`, `citas`, `cita-confirmada`), `app.js`, `style.css` y `assets/`. No hay framework ni bundler.
- `const API_BASE = 'http://localhost:3000/api'` está hardcodeado al inicio de `frontend/app.js`. Si cambias el puerto del backend en Docker, cámbialo también aquí.
- **Cache busting**: los cinco HTML cargan CSS/JS con `?v=`. Tras editar `app.js` o `style.css`, incrementa ese número en **los cinco HTML** o el navegador servirá la versión antigua (Ctrl+Shift+R o incógnito).
- Sesión en localStorage: `cognicare_token`, `cognicare_user` y `cognicare_cita_confirmada`. La página de confirmación solo lee esa última clave y redirige a `citas.html` si no existe. `citas.html` exige sesión únicamente en el cliente (`requireAuth()` en app.js), no en el servidor.
- El formulario de contacto de `index.html` es decorativo: no tiene endpoint ni handler.

## Base de datos

- `base_datos_cognicare.sql` se monta en `/docker-entrypoint-initdb.d/01-init.sql` y solo se ejecuta cuando el volumen `cognicare_data` está vacío → tras cambiar el SQL, `docker compose down -v` antes de levantar.
- Tablas: `especialidades`, `medicos`, `usuarios`, `disponibilidad`, `citas`, `historial_citas`, `notificaciones`. La semilla crea 6 especialidades y 6 médicos.
- Las contraseñas se guardan en texto plano (ejemplo educativo).

## Herramientas OpenCode del repositorio

- `opencode.json` registra dos MCP locales escritos en `mcp-servers/` con Python estándar: `cognicare-db` (solo lectura sobre la BD vía `docker compose exec ... psql`) y `cognicare-files` (archivos del proyecto con rutas restringidas). Usan `PYTHONDONTWRITEBYTECODE=1` para no generar `__pycache__`.
- `.opencode/skills/` contiene dos Skills propias: `cognicare-verificacion` (comprobar contenedores/API/configuración) y `cognicare-registro-login` (diagnosticar registro, login y caché). OpenCode las descubre solas; se cargan con la herramienta `skill`.
- `.opencode/plugins/`: plugins locales `cognicare.doctor` → herramienta `cognicare_estado_stack` (contenedores + API) y `cognicare.api-guard` → `cognicare_verificar_config` (`API_BASE` vs. puerto Docker y rutas). Verificar con `opencode plugin list`.
- Tras cambiar el comando o el entorno de un MCP en `opencode.json`, `opencode mcp list` puede seguir mostrando el error anterior hasta ejecutar `opencode service restart` (ocurrió con un `tools/list` inválido).
- `engram` es un MCP global opcional y ajeno a la tarea: binario v3.7.2 en `~/.local/bin/engram`, BD en `~/.engram/engram.db`. Si aparece `failed`, ejecuta `opencode service restart`.

## Despliegue online

- `render.yaml` despliega PostgreSQL + backend + frontend en Render con nombres únicos `cognicare-leopsur-*` (los genéricos `cognicare-frontend`/`cognicare-backend` pueden estar ocupados). El backend arranca con `node backend_ejemplo/init_db.js && node backend_ejemplo/server.js`; `init_db.js` crea tablas y semilla solo si no existe `usuarios`.
- Plan gratuito de Render: el backend se suspende a los 15 min de inactividad y tarda ~1 min en despertar; PostgreSQL gratuito caduca a los 30 días y solo se permite una base gratuita por workspace.
- `vercel.json` publica solo el frontend estático (`outputDirectory: frontend`). El backend sigue en Render.
- `backend_ejemplo/db.js` usa `DATABASE_URL` si existe; si no, las variables `DB_*` de Docker. `DB_SSL=true` activa SSL.
- `frontend/app.js` usa `http://localhost:3000/api` en local y `https://cognicare-leopsur-backend.onrender.com/api` en producción. Si cambia el nombre del servicio de Render, actualizar esa URL y subir `app.js?v=` en los cinco HTML.
- Guía completa: `DESPLIEGUE_ONLINE.md`.
- La app sigue siendo educativa: contraseñas en texto plano y token simulado; no usar con datos reales sin implementar `openspec/changes/seguridad-auth-citas/`.

## Verificación rápida

No hay tests ni lint.

```bash
docker compose ps
curl -s http://localhost:3000/api/especialidades
curl -s -X POST http://localhost:3000/api/registro -H 'Content-Type: application/json' \
  -d '{"nombre_completo":"Prueba","correo":"prueba@test.com","contrasena":"123456","fecha_nacimiento":"2000-01-01"}'
```

Para revisar consistencia de puertos/rutas usa `cognicare_verificar_config`.

## Referencias

- `LEVANTAR_DOCKER.md` — guía paso a paso para estudiantes.
- `HERRAMIENTAS_IA.md` — justificación de Skills/MCPs/Provider/Plugins que exige la tarea.
- `INFORME_GOOGLE_DOCS.md` — informe completo de la rúbrica (apartados 3 y 4), listo para copiar en Google Docs.
- `INFORME_GOOGLE_DOCS.docx` — versión Word generada con `pandoc` desde el MD; se abre directamente con Google Docs en Drive. Tras editar el MD, regenerar con `pandoc INFORME_GOOGLE_DOCS.md -t docx -o INFORME_GOOGLE_DOCS.docx`.
- `PROVEEDOR_IA.md` — ficha visible de los Providers usados: `opencode` (Big Pickle, Nemotron 3.5 Super VL Free) y `openrouter` (ERNIE-5.5-Flash-Preview free).
- `PROPUESTA_COGNICARE_CITAS.md`, `arquitectura_sistema.md` — contexto del proyecto. Los PDF originales de la tarea (`tarea.pdf` y `T.1.1 Empresa que usa Inteligencia Artificial.pdf`) no se incluyen en el repositorio.
