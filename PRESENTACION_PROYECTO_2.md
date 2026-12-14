# Presentación — CogniCare AI · Proyecto 2

**Sistema multiagente y gestión de especificaciones con OpenSpec**

---

## Diapositiva 1 · Portada

- CogniCare AI: sistema web de citas médicas (frontend estático + API Node.js/Express + PostgreSQL en Render).
- Web: https://cognicare-leopsur-frontend.onrender.com
- Evolución desde la tarea anterior: asistente único -> equipo multiagente gobernado por OpenSpec.

## Diapositiva 2 · Arquitectura actual

- `frontend/` HTML/CSS/JS sin frameworks, servido como sitio estático.
- `backend/` API REST en Express (`server.js`), conexión `db.js`, arranque con `init_db.js`.
- PostgreSQL 15 con especialidades, médicos, usuarios, disponibilidad, citas, historial y notificaciones.
- Despliegue único en Render vía `render.yaml` (BD + backend + frontend). El tier gratuito duerme el backend tras 15 min y la BD caduca a los 30 días.

## Diapositiva 3 · Sistema multiagente (visión general)

- **Orquestador:** lee OpenSpec, reparte tareas con `subagent`, revisa informes y valida el cierre. No edita código.
- **Arquitectura, Backend, Frontend y Testing:** especialistas con permisos limitados a su área.
- Definiciones ejecutables en `.opencode/agents/*.md`; contexto común en `AGENTS.md`.
- `AGENTS.md` es la fuente única de verdad: cada agente lo lee al incorporarse (§6.7) y aplica sus secciones (§6.8). Demostración real en `capturas/orquestador/03-uso-agents-md.png`.
- Evidencias separadas por agente en `capturas/`.

## Diapositiva 4 · Agentes y skills (detalle)

| Agente | Responsabilidades y funciones | Skills (finalidad) | Instrucción específica |
|---|---|---|---|
| Orquestador | Analizar, distribuir, coordinar y validar | `opencode` (subagentes), `openspec` (artefactos a tareas) | No implementa: delega y consolida |
| Arquitectura | Esquema SQL, `render.yaml`, CORS, límites Render | `cognicare-arquitectura`, `openspec` | Solo edita Render/SQL/OpenSpec/docs |
| Backend | API Express, scrypt, sesiones, logout, aislamiento | `cognicare-registro-login`, MCP `cognicare-db` | Identidad siempre desde la sesión; sin secretos en logs |
| Frontend | Interfaz responsive, token/`localStorage`, logout, caché | `cognicare-frontend`, `cognicare-registro-login` | Probar 390/768/1280 px; subir `?v=` en los 5 HTML |
| Testing | E2E con curl/navegador, greps de seguridad, capturas | `cognicare-testing`, `cognicare-verificacion` | No modifica producción: informa al orquestador |

## Diapositiva 5 · Qué es OpenSpec

- Herramienta de Spec-Driven Development: planificar con documentos antes de codificar.
- Artefactos: `proposal.md` (por qué/qué), `specs/` (comportamiento SHALL + escenarios), `design.md` (cómo), `tasks.md` (pasos verificables).
- Instalación: `npm install -g @fission-ai/openspec` (aquí 2.2.0); configuración en `openspec/config.yaml` (schema `spec-driven`, contexto y reglas en español).
- Detalle completo en `OPENSPEC.md`.

## Diapositiva 6 · Estructura y flujo OpenSpec

```text
openspec/
|-- config.yaml
|-- specs/                  # especificaciones principales vivas
`-- changes/archive/        # cambios completados y archivados
```

- Flujo: Exploración -> Propuesta -> Implementación (apply) -> Verificación -> Archivo (`openspec archive` fusiona los deltas en `specs/`).
- Comandos clave: `new change`, `instructions`, `status`, `validate`, `archive`.

## Diapositiva 7 · Specs realizados

| Spec principal | Requisitos |
|---|---|
| `autenticacion` | Hash scrypt con sal; token opaco con caducidad de 2 h; rutas protegidas con `req.usuario`; logout que invalida el token |
| `citas` | Crear citas con la identidad de la sesión ignorando el `id_usuario` del cliente; historial aislado con **403** |
| `navegacion-responsive` | Barra superior legible <=768 px; menú móvil operable con `aria-expanded`; sin regresión en escritorio |

## Diapositiva 8 · Ejemplo real A — nueva funcionalidad: autenticación segura

- Problema: contraseñas en texto plano, cualquier `Bearer` valía (`demo-token`) y logout solo local.
- Reparto: Backend (scrypt/sesiones/logout), Frontend (token real, `/api/logout`, `/mis-citas`), Arquitectura (Render/CORS sin `JWT_SECRET`), Testing (E2E).
- Verificación: suite local **21/21 PASS**; hashes `scrypt$…` en BD; migración de usuarios legacy al primer login.
- Evidencia: `capturas/orquestador/01-*.png`, `capturas/backend/01-*.png`.

## Diapositiva 9 · Ejemplo real B — mejora significativa: citas aisladas y cabecera móvil

- Aislamiento: un usuario ya no puede ver ni crear citas de otro (403 / identidad de sesión).
- Responsive: en móvil “se juntaba todo lo de arriba”; ahora contacto apilado, menú hamburguesa funcional y acciones sin desbordar (overflow 0 px a 390/768 px).
- Verificación: capturas antes/después, menú abierto, citas móvil y escritorio en `capturas/frontend/`.

## Diapositiva 10 · Verificación y evidencias

- `openspec validate` OK en ambos cambios (archivados el 2026-12-14).
- Plugin `cognicare.api-guard` actualizado a Render: URLs, health check y CORS coherentes.
- Greps de seguridad: 0 `demo-token`, 0 `JWT_SECRET` en runtime.
- Pendiente conocido: fallback legacy a retirar; sesiones en memoria (un proceso); caducidad de la BD gratuita de Render.

## Diapositiva 11 · Entregables

- Repositorio GitHub actualizado: código, `AGENTS.md`, agentes (`.opencode/agents/`), skills y `openspec/` (specs principales + cambios archivados); ramas `multispec`, `feature/seguridad-auth-citas` y `feature/mejora-responsive-movil`.
- Aplicación web funcionando en Render (enlace de la diapositiva 1).
- Documentación: `OPENSPEC.md`, `HERRAMIENTAS_IA.md`, `INFORME_PROYECTO_2.md` y esta presentación.

## Diapositiva 12 · Conclusiones

- El valor del sistema no es solo el código: es el **proceso** — OpenSpec aporta el contrato común, el orquestador coordina, los especialistas ejecutan y testing aporta evidencia.
- Las specs sobreviven al cambio: hoy son las especificaciones principales del proyecto y la base para futuras funcionalidades.
