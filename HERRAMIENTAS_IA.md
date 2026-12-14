# Herramientas de IA e Integración Multiagente — CogniCare AI (Proyecto 2)

Documento de cumplimiento de la rúbrica del Proyecto 2: **Sistema Multiagente, OpenSpec, Skills, MCPs y Plugins** utilizados en el desarrollo y evolución de CogniCare AI.

---

## 1. Sistema Multiagente y Coordinación

CogniCare AI implementa un modelo de desarrollo multiagente con un Agente Orquestador y cuatro agentes especializados. Las definiciones ejecutables están en `.opencode/agents/`:

1. **Orquestador** (`.opencode/agents/orquestador.md`): analiza la petición y el cambio OpenSpec, reparte tareas con la herramienta `subagent`, revisa los informes y cierra el flujo. No edita código ni ejecuta shell.
2. **Arquitectura** (`.opencode/agents/arquitectura.md`): valida esquema PostgreSQL, arranque con `init_db.js`, `render.yaml`, CORS y límites del tier gratuito de Render.
3. **Backend** (`.opencode/agents/backend.md`): API Express, hash `scrypt`, sesiones opacas, `POST /api/logout`, `req.usuario` y aislamiento de citas (`403`).
4. **Frontend** (`.opencode/agents/frontend.md`): interfaz responsive, token real en `localStorage`, logout remoto, menú móvil y cache busting `?v=`.
5. **Testing y Seguridad** (`.opencode/agents/testing.md`): pruebas E2E con `curl`/navegador, greps de seguridad y capturas de evidencia sin modificar producción.

### Flujos demostrados (capturas por agente en `capturas/`)

- **Flujo A — `seguridad-auth-citas`:** el orquestador reparte la revisión entre arquitectura, backend, frontend y testing; se verifican scrypt, sesiones, logout y que un usuario no pueda ver ni crear citas de otro. Evidencias: `capturas/orquestador/01-*.png`, `capturas/backend/01-*.png`, `capturas/testing/01-*.png`.
- **Flujo B — `mejora-responsive-movil`:** frontend corrige la cabecera y el menú móvil; testing captura antes/después a 390 px, menú abierto, citas móvil y escritorio. Evidencias: `capturas/orquestador/02-*.png`, `capturas/frontend/*`, `capturas/testing/02-*.png`.

---

## 2. Gestión de Especificaciones con OpenSpec

OpenSpec se integra como marco de desarrollo guiado por especificaciones (Spec-Driven Development):

- **Configuración:** `openspec/config.yaml` (schema `spec-driven`, artefactos en español).
- **Cambio 1:** `openspec/changes/archive/2026-12-14-seguridad-auth-citas/` (autenticación scrypt, sesiones opacas y citas por sesión), 11/11 tareas.
- **Cambio 2:** `openspec/changes/archive/2026-12-14-mejora-responsive-movil/` (cabecera legible en móvil y menú hamburguesa funcional), 9/9 tareas, validado con `openspec validate`.
- **Flujo:** Exploración → Propuesta → Diseño → Especificaciones → Tareas → Implementación coordinada → Verificación → Archivo.

---

## 3. Skills de OpenCode

Todas en `.opencode/skills/<nombre>/SKILL.md`:

1. **`cognicare-arquitectura`:** esquema SQL, `render.yaml`, variables de entorno y límites de Render.
2. **`cognicare-frontend`:** responsive, sesión en `localStorage`, logout, menú móvil y versiones `?v=` en los cinco HTML.
3. **`cognicare-testing`:** suite E2E de registro/login/logout/aislamiento y generación de capturas.
4. **`cognicare-registro-login`:** campos obligatorios, respuestas del API y diagnóstico del token.
5. **`cognicare-verificacion`:** estado de la API en local/Render y consistencia de configuración.

---

## 4. Servidores MCP y Plugins

- **MCP `cognicare-db`:** acceso controlado de solo lectura a PostgreSQL (especialidades, médicos, usuarios sin contraseñas y resumen de citas).
- **MCP `cognicare-files`:** lectura/escritura/búsqueda acotada al árbol del proyecto.
- **Plugin `cognicare.doctor`:** herramienta `cognicare_estado_stack` de diagnóstico del stack.
- **Plugin `cognicare.api-guard`:** herramienta `cognicare_verificar_config`; actualizado a Render/`backend/server.js` (comprueba URLs del API, `healthCheckPath`, `CORS_ORIGIN` y lista las rutas).
