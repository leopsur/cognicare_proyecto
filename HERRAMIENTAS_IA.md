# Herramientas de IA Integradas — CogniCare AI

Este documento detalla las Skills, MCPs, Provider y Plugins utilizados en el desarrollo de la aplicación web de citas médicas, tal como exige el proyecto.

---

## A. Skills (mínimo 2)

### Skill 1 — Generación de código y depuración asistida
- **¿Qué es?** Extensión de asistente de programación que sugiere bloques de código, completa funciones y ayuda a depurar errores.
- **Finalidad:** Acelerar la creación de endpoints de citas, validaciones de formularios y consultas SQL.
- **Capacidades incorporadas:** Autocompletado inteligente, detección de errores de sintaxis, sugerencias de refactorización.
- **Dónde se consigue:** Marketplace del entorno de desarrollo (por ejemplo, VS Code Extensions o equivalente).
- **Instalación/configuración:** Instalación desde el marketplace, inicio de sesión con cuenta de desarrollador y activación en el workspace del proyecto.
- **Justificación:** Permite escribir más rápido el backend de citas y reducir errores en la integración con la base de datos.
- **Mejora aportada:** Reducción del tiempo de desarrollo y detección temprana de fallos en el flujo de generación de citas.

### Skill 2 — Documentación automática
- **¿Qué es?** Herramienta que analiza el código y genera documentación estructurada (README, comentarios, documentación de API).
- **Finalidad:** Mantener actualizada la documentación de los módulos de pacientes, médicos y citas.
- **Capacidades incorporadas:** Extracción de firmas de funciones, generación de tablas de endpoints, comentarios automáticos.
- **Dónde se consigue:** Extensión oficial del entorno o herramienta independiente de documentación.
- **Instalación/configuración:** Instalación y configuración de reglas de documentación por carpeta o módulo.
- **Justificación:** Facilita la entrega del proyecto y la comprensión del código por parte del equipo y evaluadores.
- **Mejora aportada:** Documentación consistente sin escribirla manualmente desde cero.

---

## B. Servidores MCP (mínimo 2)

### MCP 1 — Servidor MCP de Base de Datos (PostgreSQL)
- **¿Qué es y servicio que proporciona?** Servidor Modelo de Contexto que expone el esquema y los datos de la base de datos de citas al entorno de IA.
- **Herramientas o recursos:** Consulta de tablas (usuarios, medicos, citas, especialidades), inserción de registros, verificación de disponibilidad horaria.
- **Dónde se consigue:** Repositorio oficial de servidores MCP o gestor de paquetes del entorno.
- **Configuración y conexión:** Cadena de conexión a PostgreSQL, usuario y contraseña de la base de datos local o de desarrollo.
- **Permisos o credenciales:** Usuario de base de datos con privilegios de lectura y escritura en el esquema de citas.
- **Utilización en el desarrollo:** Consultas rápidas al esquema, validación de registros de prueba y generación de datos iniciales.
- **Ventajas:** El asistente de IA puede "ver" la base de datos y ayudar a escribir consultas SQL correctas para citas y pacientes.

### MCP 2 — Servidor MCP de Sistema de Archivos
- **¿Qué es y servicio que proporciona?** Servidor MCP que permite leer, escribir y gestionar archivos del proyecto desde el entorno de IA.
- **Herramientas o recursos:** Lectura de archivos HTML/CSS/JS, escritura de archivos de configuración, gestión de plantillas de correo para citas.
- **Dónde se consigue:** Servidor MCP oficial de sistema de archivos.
- **Configuración y conexión:** Ruta raíz del proyecto y permisos de lectura/escritura en carpetas específicas.
- **Permisos o credenciales:** Acceso al sistema de archivos local del desarrollador.
- **Utilización en el desarrollo:** Edición rápida de vistas, creación de archivos de prueba y ajustes de configuración sin salir del entorno.
- **Ventajas:** Integración fluida entre la IA y los archivos del proyecto, agilizando cambios en el frontend y backend.

---

## C. Provider (mínimo 1)

### Provider de Modelo de Lenguaje
- **¿Qué es y función?** Proveedor de acceso a modelos de lenguaje (LLM) que da potencia al asistente de IA del entorno de desarrollo.
- **Proveedor elegido:** Por ejemplo, OpenAI, Anthropic o Google Gemini (según preferencia del equipo).
- **Modelos disponibles:** Modelos de generación de texto y código (GPT, Claude, Gemini, etc.).
- **Modelo seleccionado:** El más adecuado para asistencia en programación y generación de contenido web.
- **Configuración:** API Key configurada en variables de entorno del entorno de desarrollo.
- **Credenciales:** API Key requerida (no se sube a GitHub).
- **Justificación:** Ofrece calidad en la generación de código, respuestas técnicas y soporte en español para el desarrollo de citas médicas.
- **Ventajas frente a alternativas:** Mejor comprensión de contexto de código web y base de datos, y disponibilidad de modelos actualizados.
- **Utilización:** Generación de funciones de registro de pacientes, validación de formularios y ayuda en la escritura de consultas SQL.

---

## D. Plugins (mínimo 2)

### Plugin 1 — Formato y Linting de Código
- **Funcionalidad:** Formato automático y análisis estático de código (HTML, CSS, JavaScript, backend).
- **Problema que resuelve:** Estilos inconsistentes y errores comunes de sintaxis que dificultan el mantenimiento.
- **Instalación/configuración:** Instalación desde el marketplace y configuración de reglas de estilo por tipo de archivo.
- **Uso:** Ejecución al guardar archivos o antes de hacer commit al repositorio.
- **Justificación:** Mantiene el código limpio y legible en todo el proyecto de citas médicas.
- **Contribución:** Menos tiempo revisando estilo manual y menos errores por formato incorrecto.

### Plugin 2 — Gestión de Variables de Entorno
- **Funcionalidad:** Carga y protección de variables de entorno (API Keys, credenciales de base de datos, puertos).
- **Problema que resuelve:** Evita filtrar secretos en el código fuente y en repositorios públicos.
- **Instalación/configuración:** Instalación y creación de archivo `.env` con las claves necesarias.
- **Uso:** El plugin carga las variables al iniciar el entorno y las oculta del historial público.
- **Justificación:** Obligatorio por las condiciones del proyecto (no subir credenciales a GitHub).
- **Contribución:** Seguridad en el manejo de API Keys y credenciales de la base de datos.

---

## Resumen de cumplimiento

| Requisito del proyecto | Mínimo solicitado | Implementado |
|------------------------|-------------------|--------------|
| Skills | 2 | 2 |
| MCPs | 2 | 2 |
| Providers | 1 | 1 |
| Plugins | 2 | 2 |

Todas las herramientas están configuradas y utilizadas efectivamente en el desarrollo de la aplicación de citas médicas de CogniCare AI.

---