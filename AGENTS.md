# AGENTS.md — CogniCare AI (Proyecto 2: Sistema Multiagente y OpenSpec)

Documento maestro de contexto y reglas operativas para el equipo de agentes autónomos y el desarrollo guiado por especificaciones (Spec-Driven Development) en CogniCare AI.

## 1. Descripción y Objetivos del Proyecto

CogniCare AI es una aplicación web educativa de gestión de citas médicas que permite:
- Registro e inicio de sesión de pacientes.
- Consulta de especialidades médicas y médicos asociados.
- Selección de fecha, hora y motivo para agendar citas médicas con control de disponibilidad.
- Visualización del historial de citas del paciente autenticado.

En esta **segunda fase**, la aplicación evoluciona hacia un modelo de desarrollo multiagente asistido por **OpenSpec**, pasando de utilizar la IA como un asistente aislado a coordinar un equipo estructurado de agentes especializados supervisados por un Agente Orquestador.

---

## 2. Arquitectura y Tecnologías Utilizadas

- **Frontend:** HTML5, CSS3 modular (diseño responsive con variables CSS) y JavaScript vainilla (`frontend/`), sin frameworks. Se sirve estáticamente en producción (Render / Nginx).
- **Backend:** Node.js v22 con Express (`backend/`), API RESTful centralizada en `server.js`, conexión modular `db.js` e inicializador automático `init_db.js`.
- **Base de Datos:** PostgreSQL 15 (`base_datos_cognicare.sql`), con tablas para `especialidades`, `medicos`, `usuarios`, `disponibilidad`, `citas`, `historial_citas` y `notificaciones`.
- **Despliegue y Hosting:** Render Blueprint (`render.yaml`), integrando base de datos PostgreSQL, servicio web Node.js y sitio estático frontend.
- **Herramientas de IA y Gobernanza:** OpenCode V2, Servidores MCP locales (`cognicare-db`, `cognicare-files`), Plugins de diagnóstico (`cognicare.doctor`, `cognicare.api-guard`), Skills especializadas y OpenSpec para la gestión de especificaciones.

---

## 3. Estructura de Directorios

```text
cognicare_proyecto/
├── backend/                   # API Express, conexión y arranque (db.js, server.js, init_db.js, package.json)
├── frontend/                  # Interfaz web (HTML, CSS, JS, assets/)
├── mcp-servers/               # Servidores MCP en Python (cognicare_db.py, cognicare_files.py, mcp_base.py)
├── .opencode/                 # Configuración de OpenCode, skills y plugins locales
│   ├── plugins/               # cognicare.doctor, cognicare.api-guard
│   └── skills/                # cognicare-verificacion, cognicare-registro-login
├── openspec/                  # Gestión de especificaciones y propuestas (OpenSpec)
│   ├── config.yaml            # Configuración de OpenSpec
│   └── changes/               # Cambios activos y archivados (ej. seguridad-auth-citas)
├── capturas/                  # Evidencias en capturas y registros de prueba por agente
├── base_datos_cognicare.sql   # Script SQL inicial (esquema y datos semilla)
├── render.yaml                # Blueprint de despliegue en Render
├── opencode.json              # Registro de MCPs locales
└── AGENTS.md                  # Contexto e instrucciones generales para los agentes
```

---

## 4. Normas y Convenciones de Programación

- **Modularidad y Simplicidad:** Mantener la API clara en `backend/server.js` y la lógica de cliente limpia en `frontend/app.js`. No introducir dependencias innecesarias.
- **Manejo de Errores y Códigos HTTP:** Respuestas JSON consistentes con códigos estándar (`201 Created`, `200 OK`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict`, `500 Internal Server Error`).
- **Control de Versiones y Ramas:** Utilizar una rama específica para cada nueva funcionalidad o cambio planificado mediante OpenSpec (ej. rama `multispec` o `feature/seguridad-auth`).
- **Cache Busting en Frontend:** Al modificar `app.js` o `style.css`, incrementar el parámetro de versión (`?v=N`) en los archivos HTML correspondientes para evitar problemas de caché en producción.

---

## 5. Criterios de Diseño y Seguridad

- **Seguridad en Autenticación:** Las contraseñas deben gestionarse mediante hash seguro (`crypto.scrypt` con sal aleatoria) y los tokens de sesión deben validar la identidad en el servidor (`req.usuario`), evitando confiar ciegamente en IDs enviados desde el cliente.
- **Protección de Datos de Citas:** Las operaciones de creación y consulta de citas deben restringirse estrictamente al usuario autenticado (control de acceso mediante cabecera `Authorization: Bearer <token>`).
- **CORS Estricto:** Restringir los orígenes permitidos en la API a los dominios autorizados de la aplicación web.

---

## 6. Sistema Multiagente (Roles, Skills y Funcionamiento)

El sistema multiagente de CogniCare AI está compuesto por **un Agente Orquestador** y **cuatro Agentes Especializados**, coordinados mediante OpenSpec. Las definiciones ejecutables de OpenCode están en `.opencode/agents/` (`orquestador.md`, `arquitectura.md`, `backend.md`, `frontend.md`, `testing.md`), con permisos por alcance: el orquestador no edita ni ejecuta shell, solo delega; cada especialista solo puede editar su área.

### 6.1. Orquestador (Agente Coordinador)
- **Responsabilidades:** Analiza las peticiones del usuario, desglosa los requisitos, asigna tareas a los agentes especializados, coordina la ejecución en orden lógico y supervisa la validación final antes de fusionar los cambios.
- **Skills utilizadas:** `opencode` (subagentes y sesiones), `openspec` (convertir propuesta/diseño/tareas en trabajo asignable).
- **Instrucciones específicas:** Nunca implementa código directamente sin antes planificar con OpenSpec y delegar en el agente correspondiente. Consolida los resultados y actualiza la documentación.

### 6.2. Agente de Arquitectura
- **Responsabilidades:** Define la estructura del sistema, diseña el esquema de base de datos, revisa las restricciones técnicas y asegura la consistencia entre el backend, la BD y el despliegue en Render.
- **Skills utilizadas:** `cognicare-arquitectura` (esquema, Render y límites del tier gratuito), `openspec` (coherencia propuesta/diseño/tareas), `cognicare-verificacion`.
- **Instrucciones específicas:** Valida esquemas SQL y ficheros de configuración (`render.yaml`, `opencode.json`) antes de cualquier despliegue; solo edita `render.yaml`, SQL, `openspec/**` y esta documentación.

### 6.3. Agente de Desarrollo Backend
- **Responsabilidades:** Implementa los endpoints REST en Express, la conexión a PostgreSQL, el sistema de autenticación segura (hash scrypt, sesiones en memoria) y la lógica de negocio de citas.
- **Skills utilizadas:** `cognicare-registro-login`, MCP `cognicare-db`.
- **Instrucciones específicas:** Garantiza la validación estricta de campos obligatorios y el aislamiento por usuario autenticado en todas las rutas protegidas. No escribas contraseñas ni tokens en logs y no añadas dependencias si `crypto` nativo basta.

### 6.4. Agente de Desarrollo Frontend
- **Responsabilidades:** Diseña y desarrolla las interfaces web (HTML, CSS y JavaScript), la gestión de formularios de registro, login y el flujo interactivo de agendamiento de citas con validación de horarios.
- **Skills utilizadas:** `cognicare-frontend` (responsive, sesión, logout y cache busting), `cognicare-registro-login`, MCP `cognicare-files`.
- **Instrucciones específicas:** Mantiene la interfaz moderna, limpia y responsive, gestionando correctamente el token en `localStorage` y actualizando la versión de caché (`?v=`) en los HTML. Comprueba 390 px, 768 px y escritorio.

### 6.5. Agente de Testing y Seguridad
- **Responsabilidades:** Verifica el funcionamiento de extremo a extremo mediante pruebas manuales y scripts con `curl`, comprueba la seguridad de los endpoints y valida el cumplimiento de las especificaciones OpenSpec.
- **Skills utilizadas:** `cognicare-testing` (E2E y seguridad), `cognicare-verificacion`, plugin `cognicare.doctor`, plugin `cognicare.api-guard`.
- **Instrucciones específicas:** Realiza comprobaciones de estado de la API en local o Render, verifica códigos de error ante accesos no autorizados y valida el correcto aislamiento de citas entre usuarios. No modifica código de producción: informa al Orquestador.

### 6.6. Definiciones ejecutables y flujos demostrados

| Agente | Definición | Skills principales | Evidencia |
|---|---|---|---|
| Orquestador | `.opencode/agents/orquestador.md` | `opencode`, `openspec` | `capturas/orquestador/` |
| Arquitectura | `.opencode/agents/arquitectura.md` | `cognicare-arquitectura`, `openspec` | `capturas/arquitectura/` |
| Backend | `.opencode/agents/backend.md` | `cognicare-registro-login`, MCP `cognicare-db` | `capturas/backend/` |
| Frontend | `.opencode/agents/frontend.md` | `cognicare-frontend`, `cognicare-registro-login` | `capturas/frontend/` |
| Testing | `.opencode/agents/testing.md` | `cognicare-testing`, `cognicare-verificacion` | `capturas/testing/` |

Se demuestran dos procesos completos: **Flujo A** (`seguridad-auth-citas`: scrypt, sesiones, logout y aislamiento de citas) y **Flujo B** (`mejora-responsive-movil`: cabecera y menú móvil). Las capturas están separadas por agente bajo `capturas/` y su índice es `capturas/README.md`.

---

## 7. Integración con OpenSpec

El desarrollo de nuevas funcionalidades sigue estrictamente el flujo de trabajo OpenSpec:
1. **Exploración:** Análisis de la necesidad o carencia actual en la aplicación.
2. **Propuesta (`proposal.md`):** Definición del "Por qué" y "Qué cambia" (ej. `seguridad-auth-citas`).
3. **Diseño (`design.md`) y Tareas (`tasks.md`):** Planificación detallada de los cambios técnicos y lista de verificación paso a paso.
4. **Implementación:** Ejecución coordinada por el orquestador y los agentes especializados en su rama correspondiente.
5. **Verificación y Archivo:** Pruebas de extremo a extremo, validación con herramientas MCP/plugins y traslado del cambio al archivo histórico de OpenSpec.
