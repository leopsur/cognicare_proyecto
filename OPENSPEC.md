# OpenSpec en CogniCare AI

Guía del uso de OpenSpec en este proyecto: qué es, cómo se instaló y configuró, estructura de directorios, cómo se crean y gestionan propuestas/especificaciones/tareas y cómo se integró con el sistema multiagente.

## 1. Qué es OpenSpec y qué finalidad tiene

OpenSpec es una herramienta de **desarrollo guiado por especificaciones** (Spec-Driven Development) para trabajar con IA y con equipos. En lugar de pedir código directamente, obliga a acordar antes, en documentos versionados en el repositorio:

- **Por qué** se hace un cambio (`proposal.md`).
- **Qué comportamiento** debe tener el sistema (`specs/<capability>/spec.md`, con requisitos SHALL y escenarios WHEN/THEN verificables).
- **Cómo** se implementará (`design.md`): decisiones técnicas, alternativas, riesgos y migración.
- **Qué pasos** lo llevan a cabo (`tasks.md`): lista de tareas atómicas con checkbox y verificación.

Su finalidad en CogniCare AI es triple:

1. **Trazabilidad:** cada cambio visible en el código puede enlazarse con una propuesta, unos requisitos y unas tareas revisables.
2. **Coordinación multiagente:** el orquestador usa los artefactos como referencia común para repartir trabajo entre arquitectura, backend, frontend y testing sin ambigüedad.
3. **Verificación:** los escenarios de las specs se convierten en pruebas (curl, navegador, capturas) y en criterios para archivar el cambio.

OpenSpec no sustituye al código ni a los tests: gobierna el *antes* y el *después* del cambio (planificar, implementar contra la spec, verificar y archivar fusionando la spec en las especificaciones principales).

## 2. Instalación y configuración

En el entorno de trabajo se instaló la CLI desde npm:

```bash
npm install -g @fission-ai/openspec
openspec --version   # 2.2.0 en este entorno
```

Si el proyecto no tuviera OpenSpec, se inicializa en la raíz del repositorio:

```bash
openspec init        # crea openspec/config.yaml y la estructura de cambios
```

La configuración vigente es `openspec/config.yaml`:

```yaml
schema: spec-driven

context: |
  Diseños y tareas deben cubrir arquitectura web, backend Node/Express, PostgreSQL y frontend estático.
  Escribir todos los artefactos en español.

rules:
  proposal:
    - Mantener propuestas claras y orientadas a valor educativo y de seguridad
    - Explicar siempre qué queda fuera del alcance
  tasks:
    - Dividir las tareas en pasos atómicos y verificables

operations:
  apply:
    guidance:
      - Mantener los resúmenes de verificación concisos
  archive:
    guidance:
      - Resumir el resultado del cambio antes de finalizar
```

Elementos de configuración:

- `schema: spec-driven`: flujo propuesta → specs → diseño → tareas → implementación → verificación → archivo.
- `context`: restricciones del proyecto que la CLI inyecta al generar artefactos (arquitectura Node/Express + PostgreSQL + frontend estático, artefactos en español).
- `rules`: restricciones por artefacto (propuestas con fuera de alcance; tareas atómicas y verificables).
- `operations.apply/archive guidance`: pautas para la fase de implementación y para el cierre.

## 3. Estructura de directorios

Estado actual (tras archivar los dos cambios):

```text
openspec/
├── config.yaml
├── specs/                                   # especificaciones principales (vivas)
│   ├── autenticacion/spec.md                # 4 requisitos
│   ├── citas/spec.md                        # 2 requisitos
│   └── navegacion-responsive/spec.md        # 3 requisitos
└── changes/
    └── archive/
        ├── 2026-12-14-seguridad-auth-citas/
        │   ├── .openspec.yaml               # schema, fecha y metadatos (x-*)
        │   ├── proposal.md
        │   ├── design.md
        │   ├── tasks.md
        │   └── specs/
        │       ├── autenticacion/spec.md    # delta ADDED
        │       └── citas/spec.md            # delta ADDED
        └── 2026-12-14-mejora-responsive-movil/
            ├── .openspec.yaml
            ├── proposal.md
            ├── design.md
            ├── tasks.md
            └── specs/navegacion-responsive/spec.md
```

Mientras un cambio está en curso vive en `openspec/changes/<nombre>/` (sin el prefijo de fecha). Al archivarlo, `openspec archive` lo mueve a `changes/archive/<fecha>-<nombre>/` y fusiona sus delta specs en `openspec/specs/`.

## 4. Cómo se crean y gestionan propuestas, especificaciones y tareas

### 4.1. Crear un cambio y sus artefactos

```bash
openspec new change <nombre-kebab-case>
openspec status --change <nombre> --json
openspec instructions proposal --change <nombre> --json
openspec instructions specs    --change <nombre> --json
openspec instructions design   --change <nombre> --json
openspec instructions tasks    --change <nombre> --json
```

- `proposal.md`: *Why* (problema), *What Changes* (incluido cualquier BREAKING), *Capabilities* (nuevas/modificadas; cada una exigirá su `specs/<capability>/spec.md`) e *Impact*, siempre con el fuera de alcance.
- `specs/<capability>/spec.md`: delta con secciones `ADDED`/`MODIFIED`/`REMOVED`/`RENAMED Requirements`. Cada requisito usa `### Requirement:` con lenguaje normativo (SHALL) y al menos un escenario `#### Scenario:` con WHEN/THEN, redactado como comportamiento observable y testeable, no como implementación.
- `design.md`: contexto, goals/non-goals, decisiones con alternativas, riesgos/trade-offs y plan de migración/rollback.
- `tasks.md`: grupos numerados con tareas `- [ ] X.Y ...` atómicas, cada una con su verificación; al completarse se marcan `- [x]`.

### 4.2. Gestionar el ciclo de vida

```bash
openspec list --json                    # cambios activos y progreso de tareas
openspec list --specs                   # especificaciones principales
openspec context --json                 # raíz y contexto del proyecto
openspec validate <cambio>              # valida artefactos y deltas
openspec archive <cambio> -y            # archiva y fusiona las specs en openspec/specs/
```

## 5. Flujo de trabajo aplicado (fases)

| Fase | Qué se hace | En CogniCare AI |
|---|---|---|
| Exploración | Inspeccionar código, specs previas y contexto | Revisión de `backend/server.js` (texto plano, `demo-token`, `id_usuario` del cliente) y de la cabecera móvil |
| Propuesta | Crear cambio + proposal/specs/design/tasks | `seguridad-auth-citas` y `mejora-responsive-movil`, validados |
| Implementación | Ejecutar `tasks.md` delegando por agente | Orquestador reparte: arquitectura, backend, frontend, testing (ver `AGENTS.md` §6) |
| Verificación | `openspec validate`, tests y evidencias | Suite E2E 21/21, capturas por agente en `capturas/`, plugin api-guard OK |
| Archivo | `openspec archive -y` | Cambios archivados el 2026-12-14; specs fusionadas en `openspec/specs/` |

## 6. Integración con el sistema multiagente

El orquestador es el encargado de traducir OpenSpec a trabajo:

1. Lee `proposal.md`, las delta specs y `tasks.md` del cambio activo.
2. Asigna cada grupo de tareas al agente competente según su definición en `.opencode/agents/` (p. ej. backend ← hash/sesiones; frontend ← token/responsive; arquitectura ← Render/SQL; testing ← verificación).
3. Recoge los informes, aplica correcciones cruzadas y solo marca tareas tras verificarlas.
4. Al cerrar, valida con `openspec validate` y archiva; la documentación (`AGENTS.md`, `HERRAMIENTAS_IA.md`, informe y capturas) se actualiza en el mismo flujo.

## 7. Especificaciones realizadas

| Capability principal | Requisitos | Origen (delta archivado) |
|---|---|---|
| `autenticacion` | Hash scrypt, token opaco 2 h, rutas protegidas con `req.usuario`, logout que invalida el token | `changes/archive/2026-12-14-seguridad-auth-citas/specs/autenticacion/` |
| `citas` | Creación ligada a la sesión ignorando el `id_usuario` del cliente; historial aislado con 403 | `changes/archive/2026-12-14-seguridad-auth-citas/specs/citas/` |
| `navegacion-responsive` | Barra superior legible ≤768 px, menú móvil operable con `aria-expanded`, sin regresión en escritorio | `changes/archive/2026-12-14-mejora-responsive-movil/specs/navegacion-responsive/` |
