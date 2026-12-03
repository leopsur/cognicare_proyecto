# CogniCare AI — Aplicación Web de Citas Médicas con Inteligencia Artificial

## 1. Objetivo del Proyecto

Desarrollar una aplicación web funcional y cuidada para la gestión de citas médicas de **CogniCare AI**, una empresa nativa de inteligencia artificial en el sector de la salud y la telemedicina.

El desarrollo se realizará utilizando un entorno asistido por inteligencia artificial, integrando herramientas reales (Skills, MCPs, Providers y Plugins) que mejoren el proceso de diseño, programación, depuración y mantenimiento del software.

La aplicación no será una página estática: contará con una base de datos donde los pacientes podrán registrarse, iniciar sesión y generar citas médicas con profesionales disponibles.

---

## 2. Descripción de la Aplicación

| Apartado | Detalle |
|----------|---------|
| **Nombre del proyecto** | CogniCare AI — Sistema de Citas Médicas |
| **Problema que resuelve** | Facilitar el acceso a citas médicas, reducir tiempos de espera y organizar el triaje inicial mediante una plataforma web accesible. |
| **Público objetivo** | Pacientes que buscan citas médicas, médicos que gestionan su agenda y administradores de la clínica. |
| **Funcionalidades principales** | Registro de pacientes, inicio de sesión, catálogo de especialidades y médicos, generación de citas, historial de citas y panel de administración. |
| **Tecnologías utilizadas** | HTML/CSS/JavaScript, Node.js o Python (backend), PostgreSQL (base de datos), herramientas de IA asistida (Skills, MCPs, Provider, Plugins). |

---

## 3. Base de Datos — Registro y Citas

La aplicación cuenta con una base de datos relacional (PostgreSQL) que permite:

- Registro de pacientes con datos personales y credenciales seguras.
- Catálogo de especialidades médicas y profesionales disponibles.
- Gestión de disponibilidad horaria de cada médico.
- Generación y seguimiento de citas (pendiente, confirmada, completada, cancelada).
- Historial clínico básico por cita.

El esquema de base de datos se encuentra en el archivo `base_datos_cognicare.sql`.

---

## 4. Herramientas de Inteligencia Artificial Integradas

Para el desarrollo se han investigado, instalado, configurado y utilizado las siguientes herramientas:

### A. Skills (mínimo 2)
1. **Skill de generación de código y depuración asistida** — acelera la escritura de funciones del backend y ayuda a identificar errores en el código de citas y base de datos.
2. **Skill de documentación automática** — genera README, comentarios de código y documentación de endpoints de la API de citas.

### B. Servidores MCP (mínimo 2)
1. **MCP de base de datos PostgreSQL** — permite al entorno de desarrollo consultar el esquema de citas, tablas de pacientes y registros de disponibilidad de forma segura.
2. **MCP de sistema de archivos** — facilita la lectura y escritura de archivos de configuración, plantillas de correo y recursos del frontend durante el desarrollo.

### C. Provider (mínimo 1)
- **Provider de modelo de lenguaje** (por ejemplo, OpenAI, Anthropic o Google Gemini) — configurado con API Key para asistir en la generación de código, resumen de requisitos y creación de casos de prueba.

### D. Plugins (mínimo 2)
1. **Plugin de formato y linting de código** — mantiene el estilo consistente en HTML, CSS, JavaScript y backend.
2. **Plugin de gestión de variables de entorno** — protege credenciales y API Keys, evitando que se suban al repositorio público.

Todos los elementos están realmente configurados y utilizados en el desarrollo. Ninguna herramienta se instala sin uso efectivo.

---

## 5. Estructura del Proyecto

```
cognicare_citas/
├── backend/              # API REST y lógica de negocio
├── frontend/             # Interfaz web (registro, login, citas, admin)
├── base_datos/           # base_datos_cognicare.sql
├── documentacion/        # Presentación y manuales
├── pruebas/              # Casos de prueba
└── README.md             # Documentación del proyecto
```

---

## 6. Presentación del Proyecto

La presentación incluirá los siguientes apartados:

1. Descripción de la aplicación (nombre, problema, público, funcionalidades, tecnologías).
2. Skills utilizadas (identificación, funcionalidad, instalación, ejemplos, mejoras).
3. MCPs utilizados (servidores, servicios, configuración, ejemplos, ventajas).
4. Provider utilizado (modelos, configuración, motivos de elección, ventajas).
5. Plugins utilizados (funcionalidades, instalación, uso, mejoras).
6. Conclusiones (dificultades, herramientas más útiles, comparación con y sin herramientas de IA, mejoras futuras).

La presentación contendrá capturas de pantalla, ejemplos de configuración y demostraciones reales.

---

## 7. Entregables

1. **Código en GitHub:** repositorio con el código fuente de la aplicación.
2. **Aplicación web:** enlace a la página publicada y funcional.
3. **Presentación:** documento o presentación digital con todos los apartados indicados.

---

## 8. Condiciones Importantes

- Se utilizan al menos 2 Skills, 2 MCPs, 1 Provider y 2 Plugins.
- Todos los elementos están configurados y realmente utilizados.
- Las credenciales, contraseñas y API Keys **no** aparecen en la presentación ni en el código fuente público.
- El alumnado podrá explicar el funcionamiento de la aplicación y las herramientas incorporadas.
- Se valorará la capacidad de investigación, autonomía, creatividad y resolución de problemas.

---

## 9. Conclusiones (pendiente de completar por el alumno)

Esta sección debe ser redactada por el alumno o grupo al finalizar el proyecto, basándose en su experiencia real de desarrollo. Debe incluir obligatoriamente los siguientes apartados, según indica el enunciado original de la tarea (no incluido en el repositorio):

1. **Dificultades encontradas:** ¿Qué problemas surgieron al integrar las Skills, MCPs, Provider y Plugins? ¿Qué costó más configurar o hacer funcionar?
2. **Herramientas que han resultado más útiles:** ¿Cuál de las herramientas integradas aportó mayor valor al desarrollo y por qué?
3. **Comparación entre desarrollo sin herramientas de IA y desarrollo utilizándolas:** ¿En qué se diferenció el proceso, el tiempo y la calidad del código al usar el entorno asistido por IA frente a un desarrollo tradicional?
4. **Qué cambiaríais o mejorarías en una futura versión:** ¿Qué funcionalidades añadiríais a la aplicación de citas? ¿Qué herramientas de IA cambiaríais o configuraríais de otra manera?

---

> *Proyecto basado en el enunciado original de la tarea (no incluido en el repositorio) y en la empresa CogniCare AI desarrollada en tareas anteriores.*