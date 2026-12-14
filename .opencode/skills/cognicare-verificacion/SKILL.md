---
name: Verificación CogniCare
description: Verificar que la aplicación CogniCare AI esté funcionando de extremo a extremo (base de datos, API en local o Render y consistencia de configuración). Usar cuando la web no cargue, antes de entregar un cambio o después de reiniciar servicios.
---

# Verificación CogniCare

Comprueba el stack en este orden. Ejecuta los comandos desde la raíz del proyecto.

## 1. Stack disponible

En local no hay `docker-compose.yml`: levanta PostgreSQL (por ejemplo un contenedor en el puerto 5433), ejecuta `backend/init_db.js` y arranca `backend/server.js` con `DATABASE_URL`. En producción el stack es Render (`render.yaml`): PostgreSQL gratuita, backend Node y frontend estático.

## 2. API

Local:

```bash
curl -s http://localhost:3000/api/especialidades
curl -s http://localhost:3000/api/medicos
```

Producción:

```bash
curl -s https://cognicare-leopsur-backend.onrender.com/api/especialidades
```

Esperado: JSON con las especialidades y médicos de la semilla de `base_datos_cognicare.sql`. Recuerda que el servicio gratuito de Render se suspende tras 15 minutos sin tráfico y tarda aproximadamente un minuto en despertar.

## 3. Consistencia de configuración

- `API_BASE` en `frontend/app.js` debe ser `http://localhost:3000/api` en local y `https://cognicare-leopsur-backend.onrender.com/api` en producción.
- `CORS_ORIGIN` del backend debe incluir el origen del frontend.
- `render.yaml` debe ejecutar `backend/init_db.js` antes de `backend/server.js` y usar `/api/especialidades` como health check.
- Si están disponibles, las herramientas de los plugins `cognicare_estado_stack` y `cognicare_verificar_config` pueden resumir estado y rutas.

## 4. Frontend

Sirve `frontend/` en local (por ejemplo `python3 -m http.server 8080 -d frontend`). Los HTML cargan `style.css?v=8` y `app.js?v=7`: si editas JS/CSS, sube el número en **los cinco HTML** o el navegador servirá la versión antigua. Confirma con Ctrl+Shift+R o en modo incógnito.

## 5. Errores típicos

| Síntoma | Causa probable | Acción |
|---------|----------------|--------|
| API sin respuesta en local | Backend no arrancado o `DATABASE_URL` incorrecta | Revisar logs de `backend/server.js` y la conexión de `backend/db.js` |
| Primera carga muy lenta en Render | Servicio gratuito dormido | Esperar aproximadamente un minuto y reintentar |
| La web no registra | Caché del navegador | Subir `?v=` en los 5 HTML y recargar con Ctrl+Shift+R |
| `401` al agendar | Falta sesión válida en el cliente o token caducado | Volver a iniciar sesión; la sesión vive en `localStorage` (`cognicare_token`) |
