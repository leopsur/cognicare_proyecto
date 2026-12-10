---
name: Verificación CogniCare
description: Verificar que la aplicación CogniCare AI esté funcionando de extremo a extremo (contenedores, API y consistencia de configuración). Usar cuando la web no cargue, antes de entregar un cambio o después de reiniciar Docker.
---

# Verificación CogniCare

Comprueba el stack completo en este orden. Ejecuta los comandos desde la raíz del proyecto.

## 1. Contenedores

```bash
docker compose ps
```

Esperado: `db` en `(healthy)`, `backend` y `frontend` en `Up`. El backend espera a que `db` esté sano (healthcheck en `docker-compose.yml`).

## 2. API

```bash
curl -s http://localhost:3000/api/especialidades
curl -s http://localhost:3000/api/medicos
```

Esperado: JSON con 6 especialidades y 6 médicos (semilla de `base_datos_cognicare.sql`).

Si la API no responde, revisa `docker compose logs backend` y recuerda que **el código del backend no está montado como volumen**: tras editar `backend_ejemplo/`, hay que ejecutar `docker compose up -d --build` (un `restart` no aplica el cambio).

## 3. Consistencia de configuración

Si están disponibles las herramientas de los plugins del repo, úsalas:

- `cognicare_estado_stack` — estado de contenedores + respuesta de la API en una sola llamada.
- `cognicare_verificar_config` — compara `API_BASE` de `frontend/app.js` con el puerto publicado en `docker-compose.yml` y lista las rutas de `server.js`.

Si `API_BASE` y el puerto no coinciden, la web parecerá no hacer nada: edita `frontend/app.js` y vuelve a verificar.

## 4. Frontend

Los archivos son estáticos (bind mount `:ro`), así que no hace falta reconstruir: basta con recargar. Pero los HTML cargan `style.css?v=6` y `app.js?v=5`: si editaste JS/CSS, sube el número en **los cinco HTML** o el navegador servirá la versión antigua. Confirma con Ctrl+Shift+R o en modo incógnito.

## 5. Errores típicos

| Síntoma | Causa probable | Acción |
|---------|----------------|--------|
| `db` no está healthy | BD aún inicializando o SQL cambiado | Esperar; si cambiaste el SQL, `docker compose down -v` y levantar |
| API sin respuesta | Backend desactualizado | `docker compose up -d --build` |
| La web no registra | Caché del navegador | Subir `?v=` en los 5 HTML y recargar con Ctrl+Shift+R |
| `401` al agendar | Falta sesión en el cliente | La sesión está en localStorage; `cognicare_token` |

No intentes `npm install`: no hay `npm` en este entorno; las dependencias se instalan dentro del contenedor.
