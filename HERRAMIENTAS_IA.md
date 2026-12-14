# Herramientas de IA e Integración Multiagente — CogniCare AI (Proyecto 2)

Documento de cumplimiento de la rúbrica del Proyecto 2: **Sistema Multiagente, OpenSpec, Skills, MCPs y Plugins** utilizados en el desarrollo y evolución de CogniCare AI.

---

## 1. Sistema Multiagente y Coordinación

CogniCare AI implementa un modelo de desarrollo multiagente estructurado bajo la supervisión de un Agente Orquestador y cuatro agentes especializados:

1. **Agente Orquestador:** Analiza los requisitos de `tarea2.pdf`, desglosa las tareas, asigna responsabilidades a los agentes especializados y consolida el desarrollo.
2. **Agente de Arquitectura:** Diseña la estructura del sistema, bases de datos y configuraciones de despliegue (`render.yaml`).
3. **Agente de Desarrollo Backend:** Implementa los endpoints REST en Node.js/Express, conexión PostgreSQL y seguridad de autenticación.
4. **Agente de Desarrollo Frontend:** Desarrolla la interfaz web responsiva (HTML5, CSS3, JavaScript) y la gestión de sesiones con `localStorage`.
5. **Agente de Testing y Seguridad:** Verifica el funcionamiento de extremo a extremo y la validación de acceso mediante pruebas con `curl` y plugins diagnósticos.

---

## 2. Gestión de Especificaciones con OpenSpec

OpenSpec se integra como marco de desarrollo guiado por especificaciones (Spec-Driven Development):
- **Estructura:** Configurado en `openspec/config.yaml`, con cambios en `openspec/changes/seguridad-auth-citas/` (`proposal.md`, `design.md`, `tasks.md`) y especificaciones en `openspec/changes/seguridad-auth-citas/specs/`.
- **Flujo:** Exploración → Propuesta → Diseño → Implementación → Verificación y Archivo.

---

## 3. Skills de OpenCode

1. **`cognicare-verificacion` (`.opencode/skills/cognicare-verificacion/SKILL.md`):** Valida el estado global de contenedores, API y consistencia de configuración.
2. **`cognicare-registro-login` (`.opencode/skills/cognicare-registro-login/SKILL.md`):** Diagnostica y valida el flujo de autenticación, campos obligatorios y gestión de tokens.

---

## 4. Servidores MCP y Plugins

- **MCP `cognicare-db`:** Acceso controlado de solo lectura a PostgreSQL.
- **MCP `cognicare-files`:** Exploración segura del árbol de archivos del proyecto.
- **Plugin `cognicare.doctor`:** Añade la herramienta `cognicare_estado_stack` para monitorizar servicios.
- **Plugin `cognicare.api-guard`:** Valida la coherencia de configuración de la API y el frontend.
