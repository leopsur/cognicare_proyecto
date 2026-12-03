# Despliegue online de CogniCare AI

Este proyecto puede quedar publicado sin depender de tu ordenador de dos formas:

- **Opción recomendada: Render completo** → PostgreSQL + backend + frontend en Render. Es la opción con menos pasos y la que conserva el backend real.
- **Opción mixta: Vercel + Render** → frontend en Vercel y backend/Base de datos en Render.

> La app es un proyecto educativo: las contraseñas se guardan en texto plano y el token de sesión es simulado. No la uses con datos personales reales hasta implementar el cambio de seguridad de `openspec/changes/seguridad-auth-citas/`.

---

## 1. Subir el repositorio a GitHub

Desde la raíz del proyecto:

```bash
git status
git add -A
git commit -m "Preparar despliegue online en Render y Vercel"
git push origin main
```

Si el remoto no está configurado:

```bash
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git branch -M main
git push -u origin main
```

El repositorio incluye `render.yaml` y `vercel.json`, así que no hay que crear la configuración a mano.

Si `git push` falla con `could not read Username`, configura una de estas dos opciones:

**SSH (recomendado):**

```bash
cat ~/.ssh/id_ed25519.pub
```

Añade esa clave en GitHub → **Settings → SSH and GPG keys → New SSH key**, y después:

```bash
git remote set-url origin git@github.com:leopsur/cognicare_proyecto.git
git push origin main
```

**HTTPS con token:** usa un Personal Access Token de GitHub como contraseña, o sube el proyecto con GitHub Desktop. No escribas el token dentro del repositorio.

---

## 2. Opción recomendada: todo en Render

### 2.1 Crear el Blueprint

1. Entra en <https://dashboard.render.com> y crea una cuenta (puedes usar GitHub).
2. Pulsa **New +** → **Blueprint**.
3. Conecta tu cuenta de GitHub y selecciona el repositorio `cognicare_proyecto`.
4. Render detectará `render.yaml` y mostrará:
   - Base de datos `cognicare-leopsur-db`
   - Backend `cognicare-leopsur-backend`
   - Frontend `cognicare-leopsur-frontend`
5. Pulsa **Apply** y espera a que terminen los tres recursos.

### 2.2 Qué hace `render.yaml`

- Crea PostgreSQL gratuito con base `cognicare_citas`.
- Compila el backend con `npm install --omit=dev`.
- Antes de arrancar el backend ejecuta `backend_ejemplo/init_db.js`, que crea las tablas y los datos de ejemplo **solo la primera vez**.
- Publica `frontend/` como sitio estático.
- Inyecta `DATABASE_URL` automáticamente desde la base de datos.

### 2.3 URLs resultantes

Si mantienes los nombres del blueprint:

- Web: <https://cognicare-leopsur-frontend.onrender.com>
- API: <https://cognicare-leopsur-backend.onrender.com/api/especialidades>

El frontend ya apunta a `https://cognicare-leopsur-backend.onrender.com/api` cuando no se ejecuta en `localhost`.

### 2.4 Comprobar que funciona

```bash
curl https://cognicare-leopsur-backend.onrender.com/api/especialidades
curl https://cognicare-leopsur-backend.onrender.com/api/medicos
```

Deben aparecer 6 especialidades y 6 médicos. Después abre la web y prueba:

1. Registro de un usuario nuevo.
2. Inicio de sesión.
3. Selección de especialidad, médico, fecha y hora.
4. Confirmación de la cita y consulta en «Mis citas».

### 2.5 Limitaciones del plan gratuito

- El backend gratuito se suspende tras **15 minutos sin tráfico**. Al volver a entrar tarda aproximadamente **1 minuto** en despertar.
- La base PostgreSQL gratuita **caduca a los 30 días** de su creación. Después hay 14 días de gracia para pasarla a un plan de pago antes de que Render la elimine.
- Solo puede haber **una base PostgreSQL gratuita por workspace**. Si ya tienes otra, borra una o usa un plan de pago.
- La base gratuita tiene **1 GB** de almacenamiento y no incluye copias de seguridad.
- Para una entrega estable, revisa la fecha de caducidad en el panel de Render o usa una base externa como Neon.

### 2.6 Si cambias el nombre del backend

Los nombres `cognicare-leopsur-*` se eligieron para evitar colisiones con otros proyectos de Render. Si Render indica que un nombre ya está ocupado, cambia el nombre del servicio y edita esta línea de `frontend/app.js`:

```js
: 'https://cognicare-leopsur-backend.onrender.com/api'
```

Después incrementa la versión de caché en los cinco HTML (`app.js?v=5` → `app.js?v=6`) y vuelve a desplegar el frontend.

---

## 3. Opción mixta: frontend en Vercel + backend en Render

> **Importante:** Vercel solo no puede ejecutar el backend actual tal cual. Express necesita un servidor persistente y PostgreSQL no se ejecuta dentro de Vercel. Por eso el backend y la base de datos van en Render, y Vercel solo publica el frontend estático.

### 3.1 Desplegar primero Render

Sigue el apartado 2 para crear la base de datos y el backend. Puedes dejar también el frontend de Render creado o eliminarlo.

### 3.2 Desplegar el frontend en Vercel

1. Entra en <https://vercel.com/new>.
2. Importa el repositorio de GitHub.
3. Deja **Root Directory** en la raíz del repositorio (no elijas `frontend`).
4. Vercel leerá `vercel.json`, que indica:
   - `outputDirectory: "frontend"`
   - sin instalación de dependencias
   - sin build real (el frontend es HTML/CSS/JS estático)
5. Pulsa **Deploy**.

La web quedará en una URL tipo `https://cognicare-proyecto.vercel.app`.

Si Vercel no detecta bien el directorio, usa el plan B: en **Project Settings → General**, pon **Root Directory** en `frontend` y deja el **Output Directory** vacío o en `.`. El frontend es estático y no necesita build.

### 3.3 Comprobar CORS

El backend usa `app.use(cors())`, por lo que acepta peticiones desde el dominio de Vercel. Si más adelante quieres restringirlo, añade una variable `CORS_ORIGIN` y limita los orígenes en `backend_ejemplo/server.js`.

---

## 4. Variables de entorno

### Render

`render.yaml` ya configura:

| Variable | Origen |
|---|---|
| `DATABASE_URL` | Conexión interna de PostgreSQL |
| `JWT_SECRET` | Generado por Render |
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `22` |

Si tu base gestionada exige SSL y la conexión falla, añade en Render:

```text
DB_SSL=true
```

### Docker local

Sigue funcionando igual. `docker-compose.yml` inyecta `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD`; `db.js` usa esas variables cuando no existe `DATABASE_URL`.

---

## 5. Problemas frecuentes

### El backend arranca pero la web no carga datos

Revisa los logs del backend en Render. Si aparece un error de conexión a PostgreSQL:

- Confirma que `DATABASE_URL` está asociada al servicio.
- Prueba añadiendo `DB_SSL=true`.
- Comprueba que la base no haya caducado.

### La primera petición tarda mucho

Es normal en el plan gratuito de Render: el servicio se suspende por inactividad. Espera o sube de plan.

### Error 409 al registrarse

El correo ya existe. Usa otro correo o reinicia la base de datos.

### La web sigue mostrando una versión antigua de `app.js`

Incrementa `app.js?v=5` a `app.js?v=6` en los cinco HTML y vuelve a desplegar. En local también puedes usar Ctrl+Shift+R.

### Quiero reiniciar la base de datos en Render

Borra y recrea la base desde el panel de Render. Al volver a arrancar el backend, `init_db.js` creará el esquema y la semilla otra vez.

---

## 6. Archivos implicados

- `render.yaml`: blueprint de Render.
- `vercel.json`: configuración del frontend estático en Vercel.
- `backend_ejemplo/db.js`: conexión `pg` para Docker y hosting.
- `backend_ejemplo/init_db.js`: creación automática del esquema y la semilla.
- `backend_ejemplo/server.js`: API Express.
- `frontend/app.js`: `API_BASE` local/producción.
- `.gitignore`: evita subir `.env`, `node_modules` y bloqueos de LibreOffice.
