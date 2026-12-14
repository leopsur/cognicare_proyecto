# INFORME TAREA 2: DESARROLLO MULTIAGENTE Y GESTIÓN DE ESPECIFICACIONES CON OPENSPEC

**Proyecto:** CogniCare AI — Sistema de Citas Médicas y Gobierno de Agentes Autónomos  
**Entorno de IA:** OpenCode V2 con sistema multiagente (orquestador + subagentes especializados con permisos por alcance)  
**Fecha:** Diciembre de 2026  

---

## Índice de Cumplimiento de `tarea2.pdf`

Este documento detalla cómo cada punto de la rúbrica de la Tarea 2 ha sido implementado, dónde se encuentra ubicado en el repositorio y cómo debe explicarse para su defensa o presentación.

---

### 1. Objetivo del Proyecto (Evolución Multiagente y OpenSpec)
- **Qué se pedía:** Pasar de un asistente de programación aislado a un sistema multiagente coordinado por un orquestador, aplicando Spec-Driven Development.
- **Dónde está:** En todo el diseño operativo del repositorio y en el documento maestro `AGENTS.md`.
- **Cómo explicarlo:** CogniCare AI evoluciona con OpenCode V2: el agente orquestador lee OpenSpec y delega en subagentes especializados (arquitectura, backend, frontend y testing) con permisos limitados a su área, y consolida sus informes antes de cerrar cada flujo.

---

### 2. Contexto del Proyecto: `AGENTS.md`
- **Qué se pedía:** Crear un archivo `AGENTS.md` que defina el contexto, arquitectura, tecnologías, estructura, normas de programación, criterios de seguridad e instrucciones para los agentes.
- **Dónde está:** En la raíz del repositorio (`AGENTS.md`).
- **Cómo explicarlo:** `AGENTS.md` actúa como la constitución operativa del proyecto y fuente única de verdad para cualquier agente que se incorpora sin historial previo. Detalla objetivos, arquitectura (Frontend estático, Backend Node.js/Express, PostgreSQL, Render), estructura de carpetas, normas de programación (HTTP, ramas, cache busting), criterios de diseño/seguridad (scrypt, `req.usuario`), las instrucciones generales (§6.7) y la utilidad demostrada por agente (§6.8, captura `capturas/orquestador/03-uso-agents-md.png`), donde arquitectura/backend/frontend/testing aplican sus secciones con evidencia `archivo:línea`.

---

### 3. Sistema Multiagente
- **Qué se pedía:** Diseñar e implementar un sistema multiagente compuesto por un agente orquestador y al menos tres agentes especializados, detallando responsabilidades, tareas, skills y funcionamiento.
- **Dónde está:** Documentado en `AGENTS.md` (Sección 6), definido de forma ejecutable en `.opencode/agents/*.md` y demostrado con capturas separadas por agente en `capturas/`.
- **Agentes implementados:**
  1. **Agente Orquestador:** Analiza peticiones, distribuye subtareas con `subagent` y supervisa la validación final; no edita código directamente.
  2. **Agente de Arquitectura:** Diseña y valida esquemas SQL y la configuración de despliegue en Render (`render.yaml`).
  3. **Agente de Desarrollo Backend:** Implementa la API REST, autenticación segura con hash `scrypt` y sesiones opacas en memoria.
  4. **Agente de Desarrollo Frontend:** Desarrolla la interfaz web responsive y gestión de sesiones (`localStorage`).
  5. **Agente de Testing y Seguridad:** Ejecuta pruebas de extremo a extremo mediante `curl` y plugins diagnósticos (`cognicare.doctor`, `cognicare.api-guard`).

---

### 4. Uso de OpenSpec
- **Qué se pedía:** Instalar e integrar OpenSpec, explicando su finalidad, configuración, estructura de directorios y el ciclo de vida (exploración, propuesta, diseño, tareas, implementación, verificación y archivo).
- **Dónde está:** En la carpeta `openspec/` (`config.yaml`, cambios en `openspec/changes/archive/2026-12-14-seguridad-auth-citas/` y `openspec/changes/archive/2026-12-14-mejora-responsive-movil/`, con sus especificaciones).
- **Cómo explicarlo:** OpenSpec estandariza el desarrollo mediante especificaciones vivas. `seguridad-auth-citas` contiene propuesta, diseño, tareas y las especificaciones `autenticacion` y `citas`; `mejora-responsive-movil` añade la especificación `navegacion-responsive` para la cabecera y el menú en móvil. Ambos cambios están validados y con sus tareas completadas.

---

### 5. Integración de OpenSpec con el Sistema Multiagente
- **Qué se pedía:** Demostrar mediante un ejemplo real cómo colaboran los agentes utilizando las especificaciones de OpenSpec.
- **Dónde está:** En la rama de trabajo `multispec` y en las capturas separadas por agente de `capturas/` (índice en `capturas/README.md`).
- **Cómo explicarlo:** Se demuestran dos procesos: (A) el Orquestador lee `seguridad-auth-citas`, reparte la revisión entre Arquitectura, Backend, Frontend y Testing, aplica las correcciones (p. ej. retirar la contraseña de la consola) y verifica 21/21 pruebas E2E; (B) para `mejora-responsive-movil`, Frontend corrige la cabecera/menú y Testing aporta las capturas antes/después a 390 px y la comprobación en escritorio.

---

### 6. Evolución de la Aplicación (Nuevas Funcionalidades y Mejoras)
- **Qué se pedía:** Desarrollar como mínimo una nueva funcionalidad y una mejora significativa, planificadas con OpenSpec en ramas específicas.
- **Implementaciones realizadas:**
  - **Nueva Funcionalidad (Autenticación Segura y Sesiones):** Sustitución del almacenamiento en texto plano por hash seguro (`crypto.scrypt`), emisión de tokens opacos aleatorios con caducidad de 2 horas en un `Map` del servidor, y creación del endpoint `POST /api/logout`.
  - **Mejora Significativa (Aislamiento de Citas por Usuario):** Modificación de `POST /api/citas` y de las rutas de historial para vincular estrictamente cada cita a la identidad de sesión autenticada (`req.usuario`), respondiendo con código HTTP `403 Forbidden` ante cualquier intento de acceso o creación cruzada.
  - **Mejora Responsive (Cabecera móvil):** Barra superior apilada y legible, menú hamburguesa funcional con `aria-expanded` y ajustes de `.main-bar`/`.nav-actions` a 390 px, 768 px y escritorio, con cache busting (`style.css?v=8`, `app.js?v=7`) en los cinco HTML.

---

### 7. Entregables y Archivos Clave del Repositorio
1. **Código Fuente Completo:** `backend/`, `frontend/`, `base_datos_cognicare.sql`, `render.yaml`.
2. **Configuración de IA y Agentes:** `AGENTS.md`, `opencode.json`, `.opencode/`, `mcp-servers/`.
3. **Gobierno de Especificaciones:** Carpeta `openspec/`.
4. **Evidencias y Documentación de Apoyo:**
   - `HERRAMIENTAS_IA.md` (Detalle técnico de Skills, MCPs, Plugins y Modelos Gemini).
   - `INFORME_PROYECTO_2_COGNICARE.pdf` (Informe profesional generado en PDF para exposición).
   - `capturas/` (capturas reales separadas por agente: `orquestador/`, `arquitectura/`, `backend/`, `frontend/` y `testing/`).
5. **Aplicación Desplegada:** Operativa en Render.
