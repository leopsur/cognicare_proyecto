# 🚀 Levantar CogniCare AI con Docker Compose

No necesitas permisos de root. Todo se ejecuta con Docker.

## 1. Verificar que tienes Docker

```bash
docker --version
docker compose version
# o
docker-compose --version
```

Si no tienes Docker instalado, pídele a tu profesor o al administrador del aula que lo instale (eso sí requiere root, pero solo una vez).

## 2. Levantar todos los servicios

Desde la carpeta del proyecto:

```bash
cd /home/alumnadotarde/Descargas/cognicare_proyecto

docker compose up -d --build
```

O si usas la versión antigua:

```bash
docker-compose up -d --build
```

Esto levantará automáticamente:
- **db** → PostgreSQL en el puerto 5432 (las tablas se crean solas con `base_datos_cognicare.sql`)
- **backend** → API Node.js en el puerto 3000
- **frontend** → Nginx sirviendo la web en el puerto 80

## 3. Verificar que todo esté arriba

```bash
docker compose ps
```

Deberías ver los tres contenedores (`cognicare_db`, `cognicare_backend`, `cognicare_frontend`) en estado `Up`.

## 4. Acceder a la aplicación

| Servicio | URL |
|----------|-----|
| **Frontend (web)** | http://localhost |
| **Backend (API)** | http://localhost:3000/api/especialidades |

## 5. Comandos útiles

| Acción | Comando |
|--------|---------|
| Ver logs del backend | `docker compose logs -f backend` |
| Ver logs de la BD | `docker compose logs -f db` |
| Parar todo | `docker compose down` |
| Parar y borrar datos de la BD | `docker compose down -v` |
| Reconstruir y levantar | `docker compose up -d --build` |

## 6. Flujo de uso

1. Abre **http://localhost** en tu navegador
2. Navega por la landing (estilo corporativo como AZ Salud)
3. Regístrate como paciente en **Registrarse**
4. Inicia sesión en **Iniciar sesión**
5. En **Agendar Cita** (o Mis Citas), elige especialidad → médico → fecha/hora libre → genera la cita
6. Recibe la confirmación con detalle de la cita
7. Consulta tu historial en el panel

## 7. Publicar online sin depender de tu PC

El repositorio incluye `render.yaml` (PostgreSQL + backend + frontend en Render) y `vercel.json` (frontend en Vercel). Consulta [`DESPLIEGUE_ONLINE.md`](DESPLIEGUE_ONLINE.md) para los pasos completos.

## 8. Si algo falla

```bash
docker compose logs backend
docker compose logs db
```

La mayoría de los problemas son de conexión a la base de datos; asegúrate de que el contenedor `cognicare_db` esté sano antes de que el backend intente conectar.

---
*Proyecto CogniCare AI — Diseño inspirado en AZ Salud. Los documentos originales de la tarea no se incluyen en el repositorio.*