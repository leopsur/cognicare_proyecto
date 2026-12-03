# Herramientas de IA Integradas — CogniCare AI

Documento de cumplimiento de la tarea: **Skills, MCPs, Providers y Plugins** utilizados realmente durante el desarrollo de la aplicación web de citas médicas.

> Entorno de desarrollo: **OpenCode V2** sobre el proyecto `cognicare_proyecto` (Docker Compose: PostgreSQL + Node/Express + Nginx).
> Documentación oficial de referencia: <https://opencode.ai/v2/docs/>

---

## A. Skills (mínimo 2)

### Skill 1 — `cognicare-verificacion` (verificación del stack)

**Archivo visible:** `.opencode/skills/cognicare-verificacion/SKILL.md`

| Punto de la rúbrica | Detalle |
|---------------------|---------|
| **Qué es y finalidad** | Skill propia de OpenCode con instrucciones reutilizables para comprobar que CogniCare AI funciona de extremo a extremo: contenedores, API y consistencia de puertos/rutas. Se usa cuando la web no carga o antes de dar por terminado un cambio. |
| **Capacidades que incorpora** | Procedimiento ordenado (`docker compose ps`, `curl` a `/api/especialidades` y `/api/medicos`), interpretación del estado `healthy` de la BD, tabla de síntomas y soluciones, uso de las herramientas de los plugins (`cognicare_estado_stack`, `cognicare_verificar_config`) y recordatorio de subir el `?v=` de los HTML al editar JS/CSS. |
| **Dónde se consigue** | Creada expresamente para el proyecto en `.opencode/skills/cognicare-verificacion/SKILL.md`. OpenCode descubre las skills desde `.opencode/skills/<id>/SKILL.md` (<https://opencode.ai/docs/skills/>). |
| **Instalación / configuración** | Sin instalación: basta con que exista el directorio y el `SKILL.md` con `name` y `description` en el encabezado. La `description` permite que OpenCode la ofrezca cuando sea relevante; también se puede cargar con la herramienta `skill` (ID `cognicare-verificacion`). |
| **Por qué se eligió** | Los fallos del proyecto no suelen estar en el código sino en contenedores caídos, puertos desincronizados o caché del navegador. Centraliza esa comprobación en un procedimiento repetible. |
| **Cómo mejoró el desarrollo (demostración)** | Con este procedimiento se verificaron los tres contenedores (`db` healthy, `backend` y `frontend` Up) y la API devolvió las 6 especialidades. También permitió detectar que el backend no tiene el código montado como volumen y que, por tanto, necesita `docker compose up -d --build`, no un simple `restart`. |

### Skill 2 — `cognicare-registro-login` (diagnóstico de registro y login)

**Archivo visible:** `.opencode/skills/cognicare-registro-login/SKILL.md`

| Punto de la rúbrica | Detalle |
|---------------------|---------|
| **Qué es y finalidad** | Skill propia que guía el diagnóstico de registro e inicio de sesión: campos obligatorios reales, respuestas del API, token del frontend y caché del navegador. Se usa cuando el formulario no envía, el login no entra o aparece "faltan campos obligatorios". |
| **Capacidades que incorpora** | Comandos `curl` listos para probar `/api/registro` y `/api/login`, interpretación de `400`, `409` y `201`, explicación de que el login **no devuelve token** (el frontend crea `demo-token`), nombres de las claves de `localStorage`, aviso de **no reintroducir** `tipo_documento`/`numero_documento` y comprobación final de las versiones `app.js?v=5` / `style.css?v=6`. |
| **Dónde se consigue** | Creada expresamente para el proyecto en `.opencode/skills/cognicare-registro-login/SKILL.md`, siguiendo el formato oficial de skills de OpenCode. |
| **Instalación / configuración** | Igual que la anterior: sin instalación, se detecta automáticamente por su `description` y se puede invocar con el ID `cognicare-registro-login`. |
| **Por qué se eligió** | El error "faltan campos obligatorios" y la caché del navegador fueron las incidencias más repetidas durante el desarrollo; esta skill evita volver a cometer el mismo error. |
| **Cómo mejoró el desarrollo (demostración)** | Se aplicó para sustituir los campos de documento por `fecha_nacimiento`, probar el registro con `curl` (respuesta `201`) y demostrar que el fallo restante era de caché; se corrigió versionando los recursos en los cinco HTML. |

> **Skills de apoyo:** además se utilizaron las skills integradas `opencode` (sintaxis correcta de OpenCode V2 para configurar los MCP) y `report` (recogida ordenada de logs y evidencia). Las dos Skills **entregables y visibles como archivos en el repositorio** son las descritas arriba.

---

## B. Servidores MCP (mínimo 2)

> Ambos servidores están **configurados y conectados**. Verificación real:
> ```bash
> cd ~/Descargas/cognicare_proyecto
> opencode mcp list
> # ✓ cognicare-db     connected
> # ✓ cognicare-files  connected
> ```

### MCP 1 — `cognicare-db` (base de datos PostgreSQL)

| Punto de la rúbrica | Detalle |
|---------------------|---------|
| **Qué es / servicio** | Servidor MCP local que expone la base de datos PostgreSQL del proyecto al modelo de IA, permitiendo consultar especialidades, médicos, usuarios y citas en lenguaje natural. |
| **Herramientas que expone** | `listar_especialidades`, `listar_medicos` (JOIN con especialidades), `listar_usuarios` (sin contraseñas), `resumen_citas` (agrupado por estado) y `consulta_select` (SELECT/WITH de solo lectura, con validación que rechaza INSERT/UPDATE/DELETE y múltiples sentencias). |
| **Dónde se consigue** | Implementación propia en `mcp-servers/cognicare_db.py` usando únicamente la biblioteca estándar de Python y el protocolo MCP sobre stdio (`mcp-servers/mcp_base.py`). Referencias: <https://modelcontextprotocol.io/> y <https://opencode.ai/docs/mcp-servers/>. |
| **Configuración y conexión** | En `opencode.json` del proyecto: `"cognicare-db": { "type": "local", "command": ["python3", "mcp-servers/cognicare_db.py"], "cwd": "." }`. Las consultas se ejecutan dentro del contenedor con `docker compose exec -T db psql ...`. |
| **Permisos / credenciales** | Usuario `cognicare` y base `cognicare_citas` definidos en `docker-compose.yml`; **no se escriben credenciales en el servidor MCP**, se reutiliza el contenedor ya autenticado. Permisos de solo lectura por diseño. |
| **Uso real durante el desarrollo** | Se invocaron sus herramientas y devolvieron datos reales: `listar_especialidades` → `Cardiología, Dermatología, Ginecología, Medicina General, Pediatría, Traumatología`; `listar_medicos` → JOIN médico/especialidad; `resumen_citas` y `listar_usuarios` → respuesta vacía válida tras el reinicio limpio de la BD; `consulta_select` disponible para verificaciones puntuales. |
| **Ventajas aportadas** | Permitió comprobar el *seed* de la BD y validar el registro sin abrir `psql` manualmente; además ayudó a escribir consultas SQL correctas contra el esquema real (`usuarios`, `medicos`, `citas`, `especialidades`). |

### MCP 2 — `cognicare-files` (sistema de archivos del proyecto)

| Punto de la rúbrica | Detalle |
|---------------------|---------|
| **Qué es / servicio** | Servidor MCP local que da al modelo acceso controlado al árbol de archivos del proyecto CogniCare AI. |
| **Herramientas que expone** | `listar_archivos` (con subcarpeta opcional), `leer_archivo`, `buscar_texto` (búsqueda recursiva) y `escribir_archivo`, todas con validación de ruta. |
| **Dónde se consigue** | Implementación propia en `mcp-servers/cognicare_files.py` (biblioteca estándar de Python). Documentación del protocolo en <https://modelcontextprotocol.io/> y de integración en <https://opencode.ai/docs/mcp-servers/>. |
| **Configuración y conexión** | En `opencode.json`: `"cognicare-files": { "type": "local", "command": ["python3", "mcp-servers/cognicare_files.py"], "cwd": "." }`. Confirmado como `connected`. |
| **Permisos / credenciales** | Sin credenciales externas: permisos del sistema de archivos local del usuario. Todas las rutas se resuelven con `realpath` y se rechazan las que salgan de la raíz del proyecto; se ignoran `.git`, `node_modules`, `__pycache__` y `.opencode`. |
| **Uso real durante el desarrollo** | `buscar_texto` con `"API_BASE"` localizó `frontend/app.js:7` y `:77`, permitiendo confirmar la URL del backend. `listar_archivos` sobre `frontend/assets` confirmó tras la limpieza que solo quedaban las 4 imágenes usadas (`boceto.png`, `hero-medico.jpg`, `iasalud.jpg`, `iasalud2.jpg`). |
| **Ventajas aportadas** | Localizar referencias y comprobar archivos sin salir del asistente; fue clave para verificar que no quedaban referencias rotas después de eliminar los archivos duplicados. |

> **Nota sobre `engram`:** el perfil global de OpenCode incluye un MCP externo de memoria persistente llamado `engram`. Está instalado sin root en `/home/alumnadotarde/.local/bin/engram` (v3.7.2, binario Go descargado de los releases de `Gentleman-Programming/engram` y verificado con `checksums.txt`), configurado con ruta absoluta en `~/.config/opencode/opencode.json` y conectado (`✓ engram connected`). No pertenece a los requisitos de la tarea ni al repositorio, pero aporta memoria entre sesiones y es independiente de los dos MCPs anteriores.

---

## C. Providers (mínimo 1)

**Ficha visible del proveedor:** `PROVEEDOR_IA.md`

### Providers utilizados: `opencode` (2 modelos) + `openrouter` (1 modelo)

| Punto de la rúbrica | Detalle |
|---------------------|---------|
| **Qué es un Provider** | Proveedor de modelos de IA que OpenCode usa para generar código, texto y razonamiento. OpenCode incluye un catálogo de proveedores y modelos procedente de [models.dev](https://models.dev). |
| **Proveedores y modelos usados** | **OpenCode (`opencode`):** `opencode/big-pickle` (Big Pickle) y `opencode/nemotron-3.5-super-vl-free` (Nemotron 3.5 Super VL Free). **OpenRouter (`openrouter`):** `openrouter/baidu/ernie-5.5-flash-preview:free` (ERNIE-5.5-Flash-Preview free). Los tres son gratuitos y están `active` en el catálogo (182 modelos consultados en total). Modelo activo al terminar: `opencode/big-pickle`. |
| **Cómo se configura** | En OpenCode V2: `/connect` → elegir proveedor e introducir credenciales, y `/models` → seleccionar el modelo. El cambio de modelo no requiere modificar ningún archivo del proyecto. Consulta del catálogo: herramienta `models` / `opencode models`. |
| **Credenciales / API Key** | Los tres modelos usados son variantes `free` (coste 0). `opencode` no requiere API key propia aquí; para `openrouter` la credencial se entrega a OpenCode con `/connect` o variable de entorno. **No hay API keys escritas en el repositorio**: `docker-compose.yml` solo contiene `OPENAI_API_KEY: ${OPENAI_API_KEY:-}` vacío por defecto. |
| **Por qué se seleccionaron** | Los tres modelos son gratuitos y están disponibles en el aula. `big-pickle` responde en español y domina HTML/CSS/JS, Node/Express y PostgreSQL; `nemotron-3.5-super-vl-free` es una variante multimodal (VL) de OpenCode; `ernie-5.5-flash-preview:free` permitió contrastar con un modelo de OpenRouter. Cumplen el mínimo de 1 Provider con 2 proveedores reales. |
| **Ventajas frente a alternativas** | Tres modelos gratuitos probados; cambio de modelo en caliente con `/models`; acceso a modelos de otros fabricantes (como Baidu/ERNIE) a través de OpenRouter; todo desde el mismo entorno donde se editan archivos y se ejecutan los MCPs. |
| **Demostración de uso** | Con estos modelos se generaron y depuraron **todos** los entregables: `backend_ejemplo/server.js`, `frontend/index.html`, `registro.html`, `login.html`, `citas.html`, `cita-confirmada.html`, `app.js`, `style.css`, los dos servidores MCP, los dos plugins y los dos Skills. También se emplearon para interpretar los logs de Docker y localizar el fallo del registro; el trabajo finalizó con `opencode/big-pickle` activo. |

---

## D. Plugins (mínimo 2)

> Ambos son **plugins locales** de OpenCode V2, cargados automáticamente desde `.opencode/plugins/`. Verificación real:
> ```bash
> opencode plugin list | grep cognicare
> # cognicare.api-guard  local  .../.opencode/plugins/cognicare-api-guard/index.js
> # cognicare.doctor     local  .../.opencode/plugins/cognicare-doctor/index.js
> ```

### Plugin 1 — `cognicare.doctor` (diagnóstico del stack)

| Punto de la rúbrica | Detalle |
|---------------------|---------|
| **Funcionalidad que incorpora** | Añade la herramienta `cognicare_estado_stack`, que ejecuta `docker compose ps` y comprueba `GET /api/especialidades` devolviendo un informe único. |
| **Problema que resuelve** | El proyecto depende de 3 contenedores; cuando "no registra" o "no carga la web" había que consultar por separado contenedores, logs y API. |
| **Instalación / configuración** | Plugin local en `.opencode/plugins/cognicare-doctor/index.js`. No necesita `npm install`: OpenCode resuelve la dependencia `@opencode/plugin` y carga el directorio automáticamente. Se registra con `Plugin.define({ id: "cognicare.doctor", setup(ctx) { ... ctx.tool.transform(...) } })`. |
| **Cómo se utiliza** | Se invoca como herramienta desde el asistente (`tools.cognicare_estado_stack()` en Code Mode) escribiendo, por ejemplo: *"comprueba el estado de la web"*. |
| **Justificación** | Centraliza en una sola llamada la comprobación que antes requería tres comandos; aporta una capacidad de observabilidad que las herramientas genéricas no tenían. |
| **Demostración de su contribución** | Salida real obtenida: `backend Up 18 minutes`, `db Up 18 minutes (healthy)`, `frontend Up 18 minutes` y `API HTTP 200 — [{"id_especialidad":2,"nombre":"Cardiología",...`. Con eso se confirmó en segundos que la incidencia era de caché del navegador y no de los contenedores. |

### Plugin 2 — `cognicare.api-guard` (verificación de configuración API)

| Punto de la rúbrica | Detalle |
|---------------------|---------|
| **Funcionalidad que incorpora** | Añade la herramienta `cognicare_verificar_config`: compara `API_BASE` de `frontend/app.js` con el puerto publicado del backend en `docker-compose.yml` y lista todas las rutas definidas en `server.js`. |
| **Problema que resuelve** | Evita la desincronización de puertos/rutas (gotcha del proyecto: cambiar el puerto en Docker sin actualizar `API_BASE` deja la web "sin hacer nada" al registrar). |
| **Instalación / configuración** | Plugin local en `.opencode/plugins/cognicare-api-guard/index.js`, con el mismo sistema de carga automática y `Plugin.define({ id: "cognicare.api-guard", ... })`. |
| **Cómo se utiliza** | Se invoca como `tools.cognicare_verificar_config()` antes de dar por terminado cualquier cambio de puertos o de rutas del API. |
| **Justificación** | Aporta una funcionalidad **diferente** al plugin anterior: no diagnostica servicios en vivo, sino que valida consistencia de configuración estática. Es una comprobación de rigor que previene regresiones. |
| **Demostración de su contribución** | Salida real: `API_BASE: http://localhost:3000/api`, `Puerto en app.js: 3000`, `Puertos en docker-compose.yml: 3000`, `Resultado: OK — coinciden`, seguido de las 6 rutas (`POST /api/registro`, `POST /api/login`, `GET /api/especialidades`, `GET /api/medicos`, `POST /api/citas`, `GET /api/usuarios/:id/citas`). |

---

## Resumen de cumplimiento

| Requisito | Mínimo | Implementado | Evidencia |
|-----------|:------:|--------------|-----------|
| **Skills** | 2 | 2 (`cognicare-verificacion`, `cognicare-registro-login`) | Archivos `SKILL.md` en `.opencode/skills/`; detectados y cargados por OpenCode |
| **MCPs** | 2 | 2 (`cognicare-db`, `cognicare-files`) | `opencode mcp list` → ambos `connected`; herramientas invocadas con datos reales |
| **Providers** | 1 | 2 usados (`opencode`: Big Pickle y Nemotron 3.5 Super VL Free; `openrouter`: ERNIE-5.5-Flash-Preview free) | Ficha en `PROVEEDOR_IA.md`; IDs verificados en `/models`; 182 modelos en catálogo |
| **Plugins** | 2 | 2 (`cognicare.doctor`, `cognicare.api-guard`) | `opencode plugin list` → ambos `local`; herramientas ejecutadas con salida real |

### Comandos de verificación

```bash
cd ~/Descargas/cognicare_proyecto

opencode mcp list              # estados de conexión de los MCPs
opencode plugin list           # plugins locales activos
opencode models                # catálogo de providers/modelos
docker compose ps              # contenedores de la aplicación
```

### Seguridad

- No se han almacenado **API keys** en archivos públicos.
- El MCP de base de datos es de **solo lectura** y no expone contraseñas de usuarios.
- El MCP de archivos **restringe todas las rutas** al árbol del proyecto.
- Las credenciales de PostgreSQL se usan únicamente dentro del contenedor `db`.
