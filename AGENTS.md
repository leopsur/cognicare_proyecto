# AGENTS.md — CogniCare AI (Proyecto 2: Sistema Multiagente y OpenSpec)

Documento maestro de contexto y reglas operativas para el equipo de agentes autónomos y el desarrollo guiado por especificaciones (Spec-Driven Development) en CogniCare AI. Es la **fuente única de verdad** que lee cualquier agente (humano o IA) al incorporarse a una sesión sin contexto previo: describe qué es el proyecto, cómo está construido, qué reglas debe cumplir y cómo se coordina el equipo, de modo que todos los agentes trabajen con las mismas decisiones aunque no compartan historial de conversación.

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
│   ├── agents/                # Definiciones ejecutables de agentes (orquestador + especialistas)
│   ├── plugins/               # cognicare.doctor, cognicare.api-guard
│   └── skills/                # cognicare-arquitectura, -frontend, -testing, -verificacion, -registro-login
├── openspec/                  # Gestión de especificaciones y propuestas (OpenSpec)
│   ├── config.yaml            # Configuración de OpenSpec
│   ├── specs/                 # Especificaciones principales vivas (autenticacion, citas, navegacion-responsive)
│   └── changes/archive/       # Cambios completados y archivados (seguridad-auth-citas, mejora-responsive-movil)
├── capturas/                  # Evidencias por agente (orquestador/, arquitectura/, backend/, frontend/, testing/)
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

- **Diseño responsive y accesibilidad:** Interfaz sin frameworks, CSS con variables y media queries (390 px, 768 px y escritorio). Nada de la cabecera puede desbordar ni amontonarse en móvil; los controles interactivos (p. ej. el menú hamburguesa) deben ser operables y reflejar su estado (`aria-expanded`, etiquetas accesibles).
- **Simplicidad visual:** Mantener la línea corporativa azul médico/verde turquesa, tarjetas y espaciado consistentes entre las cinco páginas.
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

### 6.7. Instrucciones generales (aplican a todos los agentes)

1. **Leer antes de actuar:** ante cualquier tarea, leer este `AGENTS.md`, el cambio OpenSpec afectado (`proposal.md`, delta specs, `design.md`, `tasks.md`) y las skills de tu rol. No trabajar de memoria ni inventar requisitos.
2. **Trabajar dentro del alcance:** respetar los permisos de tu definición en `.opencode/agents/` (archivos editables y herramientas permitidas). Lo que está fuera de tu área se deriva al orquestador.
3. **OpenSpec primero:** ningún cambio de funcionalidad se implementa sin su cambio OpenSpec; las tareas se marcan solo tras verificarse, y al cerrar se valida (`openspec validate`) y se archiva (`openspec archive`).
4. **Sin secretos:** nunca escribir contraseñas, hashes completos ni tokens en logs, capturas ni documentación. Las evidencias se truncan/redactan.
5. **Evidencia verificable:** cada afirmación debe poder señalarse con `archivo:línea`, un comando ejecutado o una captura. Distinguir siempre entre *ejecutado*, *evidenciado en logs* y *pendiente*; jamás inventar resultados.
6. **Ramas por funcionalidad:** cada cambio OpenSpec se desarrolla en su rama (`feature/<cambio>`) y se integra en `multispec`/`main` solo tras la verificación de testing.
7. **Convenciones del proyecto (§4 y §5):** códigos HTTP consistentes, cache busting `?v=N` al tocar JS/CSS, identidad de citas siempre desde la sesión y comprobación responsive antes de cerrar.
8. **Documentar lo tocado:** si un cambio obliga a actualizar `AGENTS.md`, skills, capturas o el índice de evidencias, hacerlo en el mismo flujo y dejar constancia al orquestador.

### 6.8. Utilidad de AGENTS.md y demostración de uso por agente

**Utilidad.** Este archivo convierte el conocimiento disperso del proyecto (arquitectura, convenciones, seguridad, roles y flujo OpenSpec) en un contrato operativo único. Así, una sesión nueva —o un subagente sin historial— puede situarse en minutos, aplicar las mismas reglas que el resto del equipo y producir trabajo coherente; y un revisor humano puede auditar decisiones sin perseguir conversaciones. Sin él, cada agente tendería a reinventar convenciones (tokens falsos, rutas distintas, caché obsoleta), que es exactamente lo que las secciones §4–§6 prohíben.

**Demostración.** Cada agente aplica activamente las secciones que le competen antes y durante su trabajo:

| Agente | Cómo usa AGENTS.md | Ejemplo real | Evidencia |
|---|---|---|---|
| Orquestador | §6–§6.7: reparte por rol y exige verificación antes de cerrar | Flujos A y B coordinados tras leer OpenSpec y este documento | `capturas/orquestador/01-*.png`, `02-*.png` |
| Arquitectura | §2, §3 y §7: contrasta Render/SQL y estructura con lo aquí declarado | Validación de `render.yaml` e `init_db` contra §2 | `capturas/arquitectura/01-*.png` |
| Backend | §4 (HTTP) y §5 (seguridad): scrypt, `req.usuario`, 403 | Revisión de `server.js` contra las reglas de §5 | `capturas/backend/01-*.png` |
| Frontend | §4 (cache busting) y §5 (responsive/accesibilidad) | `style.css?v=8` y `app.js?v=7` en los 5 HTML; menú con `aria-expanded` | `capturas/frontend/` |
| Testing | §6.7 (evidencia verificable, sin secretos) | Suite E2E y greps sin `demo-token`/`JWT_SECRET` | `capturas/testing/` |

La aplicación práctica de §6.7 por los cuatro especialistas (regla leída → comprobación → evidencia `archivo:línea`) se registró en `capturas/orquestador/03-uso-agents-md.png`.

---

## 7. Integración con OpenSpec

El desarrollo de nuevas funcionalidades sigue estrictamente el flujo de trabajo OpenSpec:
1. **Exploración:** Análisis de la necesidad o carencia actual en la aplicación.
2. **Propuesta (`proposal.md`):** Definición del "Por qué" y "Qué cambia" (ej. `seguridad-auth-citas`, ya archivado).
3. **Diseño (`design.md`), specs y Tareas (`tasks.md`):** Planificación detallada y lista de verificación paso a paso.
4. **Implementación:** Ejecución coordinada por el orquestador y los agentes especializados en la rama de cada funcionalidad.
5. **Verificación y Archivo:** Pruebas de extremo a extremo, `openspec validate`, evidencias en `capturas/` y archivo del cambio (`openspec archive`), que fusiona sus delta specs en `openspec/specs/` (ver `OPENSPEC.md`).
