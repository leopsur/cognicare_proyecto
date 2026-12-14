# INFORME TAREA 2: DESARROLLO MULTIAGENTE Y GESTIÓN DE ESPECIFICACIONES CON OPENSPEC

**Proyecto:** CogniCare AI — Sistema de Citas Médicas y Gobierno de Agentes Autónomos  
**Entorno de IA:** API de Gemini (Modelos: `google/gemini-3.5-flash-lite` y variantes de soporte)  
**Fecha:** Diciembre de 2026  

---

## Índice de Cumplimiento de `tarea2.pdf`

Este documento detalla cómo cada punto de la rúbrica de la Tarea 2 ha sido implementado, dónde se encuentra ubicado en el repositorio y cómo debe explicarse para su defensa o presentación.

---

### 1. Objetivo del Proyecto (Evolución Multiagente y OpenSpec)
- **Qué se pedía:** Pasar de un asistente de programación aislado a un sistema multiagente coordinado por un orquestador, aplicando Spec-Driven Development.
- **Dónde está:** En todo el diseño operativo del repositorio y en el documento maestro `AGENTS.md`.
- **Cómo explicarlo:** CogniCare AI evoluciona integrando la API de Gemini mediante OpenCode V2, utilizando dos modelos Gemini distintos (`gemini-3.5-flash-lite` para razonamiento y código ágil, y variantes de soporte multimodal) para coordinar un equipo de agentes especializados.

---

### 2. Contexto del Proyecto: `AGENTS.md`
- **Qué se pedía:** Crear un archivo `AGENTS.md` que defina el contexto, arquitectura, tecnologías, estructura, normas de programación, criterios de seguridad e instrucciones para los agentes.
- **Dónde está:** En la raíz del repositorio (`AGENTS.md`).
- **Cómo explicarlo:** `AGENTS.md` actúa como la constitución operativa del proyecto. Detalla la arquitectura (Frontend estático, Backend Node.js/Express, Base de Datos PostgreSQL, despliegue en Render), la estructura de carpetas, el manejo de errores HTTP, las convenciones de caché (`?v=N`) y las reglas de seguridad.

---

### 3. Sistema Multiagente
- **Qué se pedía:** Diseñar e implementar un sistema multiagente compuesto por un agente orquestador y al menos tres agentes especializados, detallando responsabilidades, tareas, skills y funcionamiento.
- **Dónde está:** Documentado en `AGENTS.md` (Sección 6) y demostrado en `capturas/`.
- **Agentes implementados:**
  1. **Agente Orquestador:** Analiza peticiones, distribuye subtareas y supervisa la validación final (Modelos Gemini).
  2. **Agente de Arquitectura:** Diseña y valida esquemas SQL y la configuración de despliegue en Render (`render.yaml`).
  3. **Agente de Desarrollo Backend:** Implementa la API REST, autenticación segura con hash `scrypt` y sesiones opacas en memoria.
  4. **Agente de Desarrollo Frontend:** Desarrolla la interfaz web responsive y gestión de sesiones (`localStorage`).
  5. **Agente de Testing y Seguridad:** Ejecuta pruebas de extremo a extremo mediante `curl` y plugins diagnósticos (`cognicare.doctor`, `cognicare.api-guard`).

---

### 4. Uso de OpenSpec
- **Qué se pedía:** Instalar e integrar OpenSpec, explicando su finalidad, configuración, estructura de directorios y el ciclo de vida (exploración, propuesta, diseño, tareas, implementación, verificación y archivo).
- **Dónde está:** En la carpeta `openspec/` (`config.yaml`, cambios en `openspec/changes/seguridad-auth-citas/` y especificaciones).
- **Cómo explicarlo:** OpenSpec estandariza el desarrollo mediante especificaciones vivas. El directorio `openspec/changes/seguridad-auth-citas/` contiene el archivo de propuesta (`proposal.md`), diseño técnico (`design.md`), lista de tareas (`tasks.md`) y las especificaciones formales de `autenticacion` y `citas`.

---

### 5. Integración de OpenSpec con el Sistema Multiagente
- **Qué se pedía:** Demostrar mediante un ejemplo real cómo colaboran los agentes utilizando las especificaciones de OpenSpec.
- **Dónde está:** En la rama de trabajo `multispec` y en los registros de la carpeta `capturas/`.
- **Cómo explicarlo:** El Agente Orquestador lee `proposal.md` y `tasks.md`, asigna la implementación del hash de contraseñas al Agente Backend, la adaptación del frontend al Agente Frontend, y la verificación al Agente Testing, actualizando de forma sincronizada la documentación del proyecto.

---

### 6. Evolución de la Aplicación (Nuevas Funcionalidades y Mejoras)
- **Qué se pedía:** Desarrollar como mínimo una nueva funcionalidad y una mejora significativa, planificadas con OpenSpec en ramas específicas.
- **Implementaciones realizadas:**
  - **Nueva Funcionalidad (Autenticación Segura y Sesiones):** Sustitución del almacenamiento en texto plano por hash seguro (`crypto.scrypt`), emisión de tokens opacos aleatorios con caducidad de 2 horas en un `Map` del servidor, y creación del endpoint `POST /api/logout`.
  - **Mejora Significativa (Aislamiento de Citas por Usuario):** Modificación de `POST /api/citas` y de las rutas de historial para vincular estrictamente cada cita a la identidad de sesión autenticada (`req.usuario`), respondiendo con código HTTP `403 Forbidden` ante cualquier intento de acceso o creación cruzada.

---

### 7. Entregables y Archivos Clave del Repositorio
1. **Código Fuente Completo:** `backend/`, `frontend/`, `base_datos_cognicare.sql`, `render.yaml`.
2. **Configuración de IA y Agentes:** `AGENTS.md`, `opencode.json`, `.opencode/`, `mcp-servers/`.
3. **Gobierno de Especificaciones:** Carpeta `openspec/`.
4. **Evidencias y Documentación de Apoyo:**
   - `HERRAMIENTAS_IA.md` (Detalle técnico de Skills, MCPs, Plugins y Modelos Gemini).
   - `INFORME_PROYECTO_2_COGNICARE.pdf` (Informe profesional generado en PDF para exposición).
   - `capturas/` (Trazas y registros de ejecución multiagente).
5. **Aplicación Desplegada:** Operativa en Render.
