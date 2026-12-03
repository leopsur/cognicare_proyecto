# Informe de herramientas de IA — CogniCare AI

**Proyecto:** CogniCare AI — aplicación web de citas médicas.
**Entorno de desarrollo:** OpenCode V2 sobre Docker Compose (PostgreSQL + Node/Express + Nginx).
**Documento preparado para copiar y pegar en Google Docs.** Donde aparece `[CAPTURA: ...]`, inserta una captura de pantalla real.

> Nota: todos los elementos descritos son **nuevos y creados para este proyecto**. No se han repetido configuraciones de prácticas anteriores: los Skills, los servidores MCP y los plugins están escritos dentro del repositorio.

---

# 3. Investigación e integración de herramientas

## A. Skills (mínimo 2)

### Skill 1 — Verificación CogniCare (`cognicare-verificacion`)

**1. Qué es y cuál es su finalidad.**
Es una Skill (un archivo de instrucciones) que le dice al asistente cómo comprobar que CogniCare funciona de extremo a extremo. Su finalidad es que, cuando la web no carga o antes de dar un cambio por terminado, sigamos siempre el mismo procedimiento: contenedores, API y consistencia de puertos/rutas.

**2. Capacidades que incorpora al entorno.**
- Procedimiento ordenado: `docker compose ps` y `curl` a `/api/especialidades` y `/api/medicos`.
- Interpretación del estado `healthy` de la base de datos.
- Tabla de síntomas y soluciones (BD no sana, API sin respuesta, caché del navegador, error 401).
- Uso de las herramientas de los plugins del proyecto (`cognicare_estado_stack`, `cognicare_verificar_config`).
- Recordatorio de subir el número de versión (`?v=`) en los cinco HTML cuando se edita JS/CSS.

**3. Dónde se puede conseguir.**
Se creó expresamente para el proyecto y está en:
`cognicare_proyecto/.opencode/skills/cognicare-verificacion/SKILL.md`
OpenCode descubre automáticamente las skills que están en `.opencode/skills/<id>/SKILL.md` (documentación oficial: https://opencode.ai/docs/skills/).

**4. Cómo se instala o configura.**
No necesita instalación ni `npm`. Basta con crear la carpeta y el archivo con un encabezado así:

```yaml
---
name: Verificación CogniCare
description: Verificar que la aplicación CogniCare AI esté funcionando de extremo a extremo (contenedores, API y consistencia de configuración). Usar cuando la web no cargue o antes de entregar un cambio o después de reiniciar Docker.
---
```

El campo `description` es importante: es lo que permite a OpenCode ofrecer la skill cuando el problema encaja. También se puede cargar manualmente con la herramienta `skill` y el ID `cognicare-verificacion`.

**5. Por qué la elegí.**
Porque en este proyecto los fallos casi nunca estaban en el código, sino en contenedores caídos, puertos desincronizados o caché del navegador. Tener el procedimiento escrito evitaba repetir los mismos comandos cada vez y olvidar algún paso.

**6. Cómo mejoró el desarrollo (demostración real).**
Ejecutando el procedimiento se obtuvo esta salida real:

```text
NAME                 IMAGE                        STATUS                 PORTS
cognicare_backend    cognicare_proyecto-backend   Up 2 hours             0.0.0.0:3000->3000/tcp
cognicare_db         postgres:15-alpine           Up 2 hours (healthy)   0.0.0.0:5432->5432/tcp
cognicare_frontend   nginx:alpine                 Up 2 hours             0.0.0.0:80->80/tcp
```

```text
GET /api/especialidades → HTTP 200
2 | Cardiología
3 | Dermatología
5 | Ginecología
1 | Medicina General
4 | Pediatría
6 | Traumatología
```

Con eso se confirmó en segundos que el stack estaba bien. Además, la skill recordaba un detalle clave del proyecto: el backend **no tiene el código montado como volumen**, así que tras editarlo hay que hacer `docker compose up -d --build`, no un simple `restart`. Eso evitó perder tiempo en una incidencia real.

`[CAPTURA: archivo .opencode/skills/cognicare-verificacion/SKILL.md abierto en el editor]`
`[CAPTURA: salida de docker compose ps y del curl a /api/especialidades]`

---

### Skill 2 — Registro y login CogniCare (`cognicare-registro-login`)

**1. Qué es y cuál es su finalidad.**
Es otra Skill propia que guía el diagnóstico de registro e inicio de sesión. Su finalidad es evitar el error más repetido del desarrollo: "faltan campos obligatorios", y distinguir si el fallo está en el backend o en el caché del navegador.

**2. Capacidades que incorpora al entorno.**
- Campos obligatorios reales: `nombre_completo`, `correo`, `contrasena`, `fecha_nacimiento` (`telefono` es opcional).
- Comandos `curl` listos para probar `/api/registro` y `/api/login`.
- Interpretación de respuestas `400` (faltan campos), `409` (correo repetido) y `201` (éxito).
- Explicación de que `/api/login` **no devuelve token**: el frontend crea `demo-token` y lo guarda en `localStorage` (`cognicare_token`, `cognicare_user`, `cognicare_cita_confirmada`).
- Aviso de **no reintroducir** `tipo_documento` ni `numero_documento`, que venían de documentación antigua.
- Comprobación final de las versiones `app.js?v=5` y `style.css?v=6` en los cinco HTML.

**3. Dónde se puede conseguir.**
Creada para el proyecto en:
`cognicare_proyecto/.opencode/skills/cognicare-registro-login/SKILL.md`

**4. Cómo se instala o configura.**
Igual que la anterior: sin instalación, se detecta por su `description` y se carga con el ID `cognicare-registro-login` mediante la herramienta `skill`.

**5. Por qué la elegí.**
Porque el fallo del formulario de registro y la caché del navegador fueron las dos incidencias que más tiempo nos quitaron. Documentar el comportamiento real del API evitó volver a cometer el mismo error.

**6. Cómo mejoró el desarrollo (demostración real).**
Se aplicó para cambiar los campos de documento por `fecha_nacimiento` y probar el backend directamente:

```bash
curl -s -X POST http://localhost:3000/api/registro \
  -H 'Content-Type: application/json' \
  -d '{"nombre_completo":"Prueba","correo":"prueba@test.com","contrasena":"123456","fecha_nacimiento":"2000-01-01"}'
```

Resultado: `201` con el usuario creado. Eso demostró que el backend funcionaba y que el problema estaba en el caché del navegador; se solucionó versionando los recursos (`app.js?v=5`, `style.css?v=6`) en los cinco HTML y recargando con Ctrl+Shift+R.

`[CAPTURA: comando curl de registro y respuesta 201 en la terminal]`
`[CAPTURA: página registro.html funcionando en el navegador]`

---

## B. MCPs (mínimo 2)

### MCP 1 — `cognicare-db` (base de datos PostgreSQL)

**1. Qué es y qué servicio proporciona.**
Es un servidor MCP (Model Context Protocol) local que conecta el modelo de IA con la base de datos PostgreSQL del proyecto. Permite consultar especialidades, médicos, usuarios y citas sin abrir `psql` a mano.

**2. Herramientas o recursos que pone a disposición del modelo.**
- `listar_especialidades`
- `listar_medicos` (con JOIN a especialidades)
- `listar_usuarios` (sin exponer contraseñas)
- `resumen_citas` (agrupado por estado)
- `consulta_select` (SELECT/WITH de solo lectura; rechaza INSERT/UPDATE/DELETE y múltiples sentencias)

**3. Dónde se consigue.**
Implementación propia en `mcp-servers/cognicare_db.py`, con la base del protocolo en `mcp-servers/mcp_base.py`, usando solo la biblioteca estándar de Python. Referencias: https://modelcontextprotocol.io/ y https://opencode.ai/docs/mcp-servers/.

**4. Cómo se configura y conecta.**
En `opencode.json` de la raíz del proyecto:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "cognicare-db": {
        "type": "local",
        "command": ["python3", "mcp-servers/cognicare_db.py"],
        "cwd": ".",
        "environment": { "PYTHONDONTWRITEBYTECODE": "1" }
      }
    }
  }
}
```

Las consultas se ejecutan dentro del contenedor con `docker compose exec -T db psql ...`. Verificación real:

```text
$ opencode mcp list
✓ cognicare-db     connected
✓ cognicare-files  connected
✓ engram           connected
```

**5. Permisos o credenciales.**
No guarda credenciales en el código: reutiliza el usuario `cognicare` y la base `cognicare_citas` definidos en `docker-compose.yml`. Está diseñado con permisos de solo lectura.

**6. Demostración de uso real.**
Se invocaron sus herramientas y devolvieron datos reales:

```text
listar_especialidades →
2 | Cardiología
3 | Dermatología
5 | Ginecología
1 | Medicina General
4 | Pediatría
6 | Traumatología

resumen_citas → (sin resultados)
```

También permitió comprobar el *seed* de la base de datos y escribir consultas SQL correctas contra el esquema real (`usuarios`, `medicos`, `citas`, `especialidades`).

**7. Ventajas aportadas.**
Ahorró mucho tiempo: en lugar de abrir terminal, recordar credenciales y escribir SQL a mano, el modelo podía consultar la BD directamente y verificar si el registro funcionaba. Es un MCP que interactúa con un servicio externo real (base de datos), justo lo que se valora en la tarea.

`[CAPTURA: opencode mcp list con cognicare-db connected]`
`[CAPTURA: resultado de listar_especialidades en el asistente]`

---

### MCP 2 — `cognicare-files` (sistema de archivos del proyecto)

**1. Qué es y qué servicio proporciona.**
Es un servidor MCP local que da al modelo acceso controlado al árbol de archivos de CogniCare: puede listar, leer, buscar texto y escribir archivos, pero solo dentro del proyecto.

**2. Herramientas o recursos que pone a disposición del modelo.**
- `listar_archivos` (con subcarpeta opcional)
- `leer_archivo`
- `buscar_texto` (búsqueda recursiva)
- `escribir_archivo`

Todas validan la ruta con `realpath` y rechazan las que salen de la raíz del proyecto.

**3. Dónde se consigue.**
Implementación propia en `mcp-servers/cognicare_files.py`, con biblioteca estándar de Python, documentada en https://modelcontextprotocol.io/.

**4. Cómo se configura y conecta.**
En el mismo `opencode.json`:

```json
"cognicare-files": {
  "type": "local",
  "command": ["python3", "mcp-servers/cognicare_files.py"],
  "cwd": ".",
  "environment": { "PYTHONDONTWRITEBYTECODE": "1" }
}
```

Confirmado como `connected` con `opencode mcp list`.

**5. Permisos o credenciales.**
Sin credenciales externas: usa los permisos del sistema de archivos del usuario. Se ignoran `.git`, `node_modules`, `__pycache__` y `.opencode` para no tocar archivos del entorno.

**6. Demostración de uso real.**
- `buscar_texto` con `"API_BASE"` localizó `frontend/app.js:7` y `:77`, lo que permitió confirmar la URL del backend.
- `listar_archivos` sobre `frontend/assets` confirmó que solo quedaban las cuatro imágenes usadas (`boceto.png`, `hero-medico.jpg`, `iasalud.jpg`, `iasalud2.jpg`) tras eliminar duplicados.

**7. Ventajas aportadas.**
Permitió localizar referencias y revisar archivos sin salir del asistente. Fue clave para verificar que no quedaban rutas rotas después de borrar imágenes duplicadas. Junto con el MCP de base de datos cubre dos servicios distintos: datos y sistema de archivos.

`[CAPTURA: búsqueda de "API_BASE" con cognicare-files]`

---

## C. Providers (mínimo 1)

**1. Qué es un Provider y qué función desempeña.**
Es el proveedor de modelos de inteligencia artificial que OpenCode usa para generar código, texto y razonamiento. Sin Provider, el entorno no puede "pensar". Es como elegir el motor del coche: OpenCode es el coche y el Provider entrega el motor.

**2. Proveedor elegido y modelos que ofrece.**
Se usaron **2 proveedores y 3 modelos**, todos gratuitos y activos en el catálogo (consultado con `opencode models`):

| Proveedor | Modelo | ID exacto | Coste |
|-----------|--------|-----------|-------|
| OpenCode (`opencode`) | Big Pickle | `opencode/big-pickle` | Gratis |
| OpenCode (`opencode`) | Nemotron 3.5 Super VL Free | `opencode/nemotron-3.5-super-vl-free` | Gratis |
| OpenRouter (`openrouter`) | ERNIE-5.5-Flash-Preview (free) | `openrouter/baidu/ernie-5.5-flash-preview:free` | Gratis |

Modelo activo al finalizar: `opencode/big-pickle`.

**3. Cómo se configura en el entorno.**
Se hace dentro de OpenCode, **no en los archivos del proyecto**:

```text
/connect  → elegir proveedor e introducir credenciales
/models   → seleccionar el modelo
```

Para verificarlo: `opencode models` o la herramienta `models`. Si se abre `opencode.json` buscando el Provider, no aparece ahí: en ese archivo solo están los MCPs.

**4. Credenciales o API Key.**
Los tres modelos son variantes `free`. `opencode` no necesita API key propia en el aula. Para `openrouter` la credencial se entrega a OpenCode con `/connect` o variable de entorno. **No hay ninguna API key escrita en el repositorio**: `docker-compose.yml` solo declara `OPENAI_API_KEY: ${OPENAI_API_KEY:-}` con valor vacío por defecto.

**5. Por qué se seleccionó.**
Porque son gratuitos, responden en español y conocen exactamente las tecnologías del proyecto (HTML/CSS/JS, Node/Express y PostgreSQL). Además, al probar tres modelos de dos proveedores se demuestra investigación real, no repetir la configuración por defecto.

**6. Ventajas frente a alternativas.**
Cambio de modelo en caliente con `/models`, sin editar archivos; variedad de fabricantes (NVIDIA, Baidu) a través de OpenCode y OpenRouter; coste cero; y acceso desde el mismo entorno donde se editan los archivos y se ejecutan los MCPs.

**7. Demostración de uso en el desarrollo.**
Con estos modelos se generaron y depuraron **todos** los entregables: `backend_ejemplo/server.js`, las cinco páginas del frontend, `app.js`, `style.css`, los dos servidores MCP, los dos plugins y los dos Skills. También se usaron para interpretar los logs de Docker y localizar el fallo del registro.

`[CAPTURA: selector /models con Big Pickle, Nemotron y ERNIE]`
`[CAPTURA: salida de opencode models filtrada por "ERNIE" o "Big Pickle"]`

---

## D. Plugins (mínimo 2)

### Plugin 1 — `cognicare.doctor`

**1. Funcionalidad que incorpora.**
Añade la herramienta `cognicare_estado_stack`, que en una sola llamada ejecuta `docker compose ps` y comprueba `GET /api/especialidades`, devolviendo un informe único.

**2. Problema que resuelve.**
El proyecto depende de tres contenedores. Cuando "no registra" o "no carga la web" había que consultar por separado contenedores, logs y API. Este plugin lo resume en una sola acción.

**3. Cómo se instala o configura.**
Es un plugin local en `.opencode/plugins/cognicare-doctor/index.js`. No necesita `npm install`: OpenCode resuelve `@opencode/plugin` y carga el directorio automáticamente. Se registra así:

```js
import { Plugin } from "@opencode/plugin"

export default Plugin.define({
  id: "cognicare.doctor",
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.add({
        name: "cognicare_estado_stack",
        description: "Comprueba el estado de db/backend/frontend y verifica GET /api/especialidades.",
        input: { type: "object", properties: {}, additionalProperties: false },
        execute: async () => { /* docker compose ps + fetch */ },
      })
    })
  },
})
```

Verificación real:

```text
$ opencode plugin list
cognicare.api-guard  local  .../.opencode/plugins/cognicare-api-guard/index.js
cognicare.doctor     local  .../.opencode/plugins/cognicare-doctor/index.js
```

**4. Cómo se utiliza.**
Se invoca como herramienta desde el asistente escribiendo, por ejemplo: *"comprueba el estado de la web"*.

**5. Justificación de su elección.**
Centraliza en una llamada lo que antes requería tres comandos. Aporta observabilidad del entorno, algo que las herramientas genéricas no tenían.

**6. Demostración de su contribución.**
Salida real obtenida:

```text
CONTENEDORES
SERVICE    STATUS
backend    Up 2 hours
db         Up 2 hours (healthy)
frontend   Up 2 hours

API
HTTP 200 — [{"id_especialidad":2,"nombre":"Cardiología",...
```

Con eso se confirmó en segundos que la incidencia era de caché del navegador y no de los contenedores.

`[CAPTURA: salida de cognicare_estado_stack en el asistente]`

---

### Plugin 2 — `cognicare.api-guard`

**1. Funcionalidad que incorpora.**
Añade la herramienta `cognicare_verificar_config`: compara `API_BASE` de `frontend/app.js` con el puerto publicado del backend en `docker-compose.yml` y lista las rutas definidas en `server.js`.

**2. Problema que resuelve.**
Evita la desincronización de puertos y rutas. En este proyecto, cambiar el puerto en Docker sin actualizar `API_BASE` deja la web "sin hacer nada" al registrar, y es difícil de detectar mirando solo el navegador.

**3. Cómo se instala o configura.**
Plugin local en `.opencode/plugins/cognicare-api-guard/index.js`, con el mismo sistema de carga automática y `Plugin.define({ id: "cognicare.api-guard", ... })`. Lee tres archivos (`app.js`, `docker-compose.yml` y `server.js`) y aplica expresiones regulares para extraer puertos y rutas.

**4. Cómo se utiliza.**
Se invoca como `cognicare_verificar_config()` antes de dar por terminado cualquier cambio de puertos o de rutas del API.

**5. Justificación de su elección.**
Aporta una funcionalidad **diferente** al plugin anterior: no diagnostica servicios en vivo, sino que valida consistencia de configuración estática. Es una comprobación de rigor que previene regresiones. Cumple el requisito de que los plugins no dupliquen herramientas.

**6. Demostración de su contribución.**
Salida real:

```text
API_BASE: http://localhost:3000/api
Puerto en app.js: 3000
Puertos del backend en docker-compose.yml: 3000
Resultado: OK — coinciden

Rutas del API:
  - POST /api/registro
  - POST /api/login
  - GET /api/especialidades
  - GET /api/medicos
  - POST /api/citas
  - GET /api/usuarios/:id/citas
```

Esto confirmó que la configuración era correcta y que las seis rutas existían en el backend.

`[CAPTURA: salida de cognicare_verificar_config]`

---

# 4. Presentación del proyecto

## Descripción de la aplicación

**Nombre del proyecto:** CogniCare AI.

**Problema o necesidad que resuelve:** Muchas personas necesitan pedir cita con un médico sin tener que llamar por teléfono ni desplazarse. CogniCare ofrece un formulario web sencillo para registrarse, elegir especialidad y médico, reservar una cita y consultar el historial.

**Público al que va dirigida:** Pacientes que buscan una forma rápida y clara de gestionar sus citas médicas; también es un proyecto educativo para demostrar una aplicación full-stack.

**Funcionalidades principales:**
1. Registro de usuarios con validación de campos obligatorios.
2. Inicio de sesión con sesión local en el navegador.
3. Catálogo público de especialidades y médicos (con filtro por especialidad).
4. Agendamiento de citas con fecha, hora y médico.
5. Confirmación de la cita y consulta del historial.
6. Diseño corporativo adaptable y estilos de impresión.

**Tecnologías utilizadas:**
- Frontend: HTML, CSS y JavaScript puro (sin framework ni bundler), servido por Nginx.
- Backend: Node.js con Express y PostgreSQL (`pg`), dentro de un contenedor.
- Base de datos: PostgreSQL 15 con esquema y datos semilla.
- Contenedores: Docker Compose con tres servicios (`db`, `backend`, `frontend`).
- Entorno de desarrollo: OpenCode V2 con Skills, MCPs, Providers y Plugins.

`[CAPTURA: portada de index.html]`
`[CAPTURA: página de citas.html con el listado de médicos]`

## Skills utilizadas

| Skill | Funcionalidad | Instalación y configuración | Ejemplo de uso | Mejora aportada |
|-------|---------------|-----------------------------|----------------|-----------------|
| `cognicare-verificacion` | Procedimiento para comprobar contenedores, API y configuración | Archivo `SKILL.md` en `.opencode/skills/`, sin instalación | "verifica que la web esté funcionando" | Detectó que el backend necesita rebuild y evitó revisar tres comandos a mano |
| `cognicare-registro-login` | Diagnóstico de registro, login y caché | Igual que la anterior | "el registro da faltan campos obligatorios" | Corrigió los campos reales y demostró que el fallo restante era caché |

## MCPs utilizados

| MCP | Servicios y herramientas | Instalación y configuración | Ejemplo de uso | Mejora aportada |
|-----|--------------------------|-----------------------------|----------------|-----------------|
| `cognicare-db` | Consultas de solo lectura a PostgreSQL: especialidades, médicos, usuarios, citas | `python3 mcp-servers/cognicare_db.py` registrado en `opencode.json` | `listar_especialidades`, `resumen_citas` | Verificó el seed y las consultas sin abrir `psql` |
| `cognicare-files` | Listar, leer, buscar y escribir archivos del proyecto con rutas seguras | `python3 mcp-servers/cognicare_files.py` registrado en `opencode.json` | `buscar_texto("API_BASE")` | Localizó la URL del backend y comprobó imágenes sin rutas rotas |

## Provider utilizado

| Proveedor | Modelos disponibles y seleccionado | Configuración y conexión | Motivos de la elección | Ventajas obtenidas |
|-----------|------------------------------------|---------------------------|------------------------|--------------------|
| OpenCode y OpenRouter | Big Pickle, Nemotron 3.5 Super VL Free y ERNIE-5.5-Flash-Preview (free). Seleccionado final: `opencode/big-pickle` | `/connect` y `/models`; verificado con `opencode models` | Gratuitos, en español y con conocimiento de las tecnologías del proyecto | Sin coste, cambio en caliente y comparación entre proveedores |

## Plugins utilizados

| Plugin | Funcionalidad | Instalación y configuración | Ejemplo de uso | Mejora aportada |
|--------|---------------|-----------------------------|----------------|-----------------|
| `cognicare.doctor` | Estado de contenedores + respuesta de la API en una llamada | Archivo local en `.opencode/plugins/`, carga automática | "comprueba el estado de la web" | Diagnosticó incidencias en segundos |
| `cognicare.api-guard` | Comparación de puertos/rutas y listado de rutas del API | Igual que el anterior | "verifica la configuración antes de terminar" | Previno desincronización de `API_BASE` |

## Conclusiones

**Dificultades encontradas.**
1. El formulario de registro fallaba porque se usaban campos de documento que el API no exigía; la documentación antigua inducía a error.
2. Después de arreglar el backend, el navegador seguía mostrando la versión antigua por caché.
3. Los MCPs dejaron de conectarse hasta que se añadió el campo `name` a cada herramienta y se reinició el servicio con `opencode service restart`.
4. El backend no reflejaba los cambios con un `restart`; había que reconstruir la imagen con `docker compose up -d --build`.

**Herramientas que han resultado más útiles.**
- La Skill `cognicare-registro-login`, porque resolvió el fallo más repetido.
- El MCP `cognicare-db`, porque permitió validar datos reales sin salir del asistente.
- El plugin `cognicare.api-guard`, porque evitó un error silencioso de puertos.

**Comparación: desarrollo sin estas herramientas vs. con ellas.**

| Sin herramientas | Con herramientas |
|------------------|------------------|
| Abrir terminal, contenedores y `psql` por separado | Una sola herramienta resume el estado del stack |
| Escribir SQL a mano y recordar credenciales | Consultas seguras desde el asistente |
| Buscar archivos con el explorador | Búsqueda de texto dentro del proyecto |
| Cambiar de modelo editando configuración | Cambio en caliente con `/models` |
| Repetir diagnósticos después de cada cambio | Procedimientos documentados en Skills |

**Qué cambiaría o mejoraría en una futura versión.**
1. Sustituir el `demo-token` por JWT real con expiración.
2. Guardar las contraseñas con hash en lugar de texto plano.
3. Añadir validación de citas solapadas y control de disponibilidad real.
4. Incluir tests automáticos y un pipeline CI.
5. Ampliar los MCPs con un servicio externo adicional (por ejemplo, notificaciones o calendario).

---

## Evidencias que deben ir en el documento final

- `[CAPTURA]` Estructura de carpetas con `.opencode/skills/`, `.opencode/plugins/` y `mcp-servers/`.
- `[CAPTURA]` Contenido de un `SKILL.md` y de `opencode.json`.
- `[CAPTURA]` `opencode mcp list` y `opencode plugin list`.
- `[CAPTURA]` Herramientas de los plugins ejecutadas con salida real.
- `[CAPTURA]` `curl` de registro y login con respuestas reales.
- `[CAPTURA]` Selector `/models` con los tres modelos utilizados.
- `[CAPTURA]` Aplicación funcionando: registro, login, citas y confirmación.
