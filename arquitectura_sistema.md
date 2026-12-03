# Arquitectura del Sistema — CogniCare AI Citas Médicas

## 1. Visión General

El sistema sigue una arquitectura en capas, separando la presentación, la lógica de negocio y el acceso a datos. Los módulos de inteligencia artificial se conectan al núcleo a través de interfaces estándar, inspirados en los contenidos del documento base (PLN, visión por computador, ingeniería del conocimiento, aprendizaje supervisado y agentes conversacionales).

```
[ Frontend Web ]  <--->  [ API REST Backend ]  <--->  [ Base de Datos ]
       (React/Vue)          (Node.js / Python)          (PostgreSQL)
                                       |
                                       v
                            [ Módulos de Inteligencia Artificial ]
                    (PLN • Visión por Computador • Conocimiento)
```

---

## 2. Capas del Sistema

### Capa de Presentación (Frontend)
- Interfaz para pacientes: registro, login, catálogo de médicos, agendamiento de citas, historial.
- Interfaz para administradores: gestión de usuarios, médicos, especialidades y citas.
- Diseño responsivo y accesible.

### Capa de Lógica de Negocio (Backend)
- Autenticación y autorización (JWT).
- Gestión de citas y disponibilidad.
- Validación de datos de entrada.
- Integración con módulos de inteligencia artificial.

### Capa de Datos (Base de Datos)
- PostgreSQL como motor relacional.
- Tablas: usuarios, medicos, especialidades, citas, disponibilidad, historial_citas, notificaciones.

### Capa de Inteligencia Artificial
Módulos inspirados en el documento base:
- **Procesamiento del Lenguaje Natural (PLN):** para entender consultas de voz o texto de los pacientes.
- **Visión por Computador (CNN):** para detección de lesiones y análisis de radiografías.
- **Ingeniería del Conocimiento:** ontologías y sistemas expertos basados en reglas Si-Entonces.
- **Aprendizaje Supervisado:** clasificación de afecciones médicas con datos etiquetados.

---

## 3. Flujo de una Cita

1. El paciente se registra o inicia sesión.
2. Explora el catálogo de especialidades y selecciona un médico.
3. Elige fecha y hora disponibles.
4. El sistema valida la disponibilidad en la base de datos.
5. Se genera la cita con estado "pendiente".
6. El médico confirma la cita.
7. El paciente recibe notificación.

---

## 4. Tecnologías Sugeridas

| Componente | Opción recomendada |
|------------|-------------------|
| Backend | Node.js con Express o Python con FastAPI |
| Base de datos | PostgreSQL |
| Frontend | React, Vue o HTML/CSS/JS vanilla |
| Autenticación | JWT (JSON Web Tokens) |
| IA / Provider | OpenAI, Anthropic, Google Gemini, ElevenLabs, etc. |
| Despliegue | Render, Railway, Vercel o local con Docker |

---

## 5. Seguridad

- Contraseñas almacenadas con hash (bcrypt).
- Tokens de sesión con tiempo de expiración.
- Validación de entrada para prevenir inyecciones SQL y XSS.
- Acceso restringido a endpoints de administración.

---