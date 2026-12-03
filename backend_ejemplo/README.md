# Backend — CogniCare AI

API Node.js + Express + PostgreSQL para el proyecto educativo de citas médicas.

## Levantar el backend

El flujo real del proyecto es Docker Compose desde la raíz del repositorio:

```bash
docker compose up -d --build
```

- API: `http://localhost:3000/api`
- Web: `http://localhost`
- Logs: `docker compose logs -f backend`

Las variables de entorno (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `PORT`) las inyecta `docker-compose.yml`; no hace falta copiar `.env` ni ejecutar `npm install` en el equipo anfitrión. Las dependencias se instalan dentro de la imagen (`backend_ejemplo/Dockerfile`).

**Importante:** el código del backend no está montado como volumen. Después de editar `server.js` o el `Dockerfile` hay que ejecutar `docker compose up -d --build`; un `restart` no aplica los cambios.

## Base de datos

PostgreSQL corre en el contenedor `cognicare_db`. El esquema `../base_datos_cognicare.sql` se monta en `/docker-entrypoint-initdb.d/01-init.sql` y solo se ejecuta cuando el volumen `cognicare_data` está vacío.

Si cambias el SQL y necesitas reinicializar:

```bash
docker compose down -v
docker compose up -d --build
```

Eso borra usuarios y citas existentes.

## Rutas principales

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/registro` | Registrar paciente |
| POST | `/api/login` | Iniciar sesión |
| GET | `/api/especialidades` | Listar especialidades |
| GET | `/api/medicos` | Listar médicos (filtro opcional `?id_especialidad=`) |
| POST | `/api/citas` | Generar cita médica (requiere `Bearer`) |
| GET | `/api/usuarios/:id/citas` | Citas de un usuario (requiere `Bearer`) |

## Despliegue online

En Render, el backend usa `DATABASE_URL` y ejecuta `init_db.js` antes de arrancar para crear las tablas y la semilla si la base está vacía:

```bash
node init_db.js && node server.js
```

`db.js` acepta `DATABASE_URL` o las variables `DB_*` de Docker. Si la base gestionada exige SSL, define `DB_SSL=true`.

Guía completa: [`../DESPLIEGUE_ONLINE.md`](../DESPLIEGUE_ONLINE.md).

## Nota educativa

Este es un ejemplo didáctico. Las contraseñas se guardan en texto plano en `contrasena_hash`, `/api/login` no emite un token real y `requireAuth` acepta cualquier `Bearer` no vacío. No lo uses en producción sin añadir hash de contraseñas, autenticación real, validación y control de acceso.
