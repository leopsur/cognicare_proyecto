# Frontend — CogniCare AI Citas Médicas (Diseño Corporativo)

Interfaz web profesional inspirada en **AZ Salud** (azsalud.com.bo), adaptada al contenido de **CogniCare AI**: sistema de citas médicas con inteligencia artificial, base de datos para registro de pacientes y generación de citas.

## Estructura

| Archivo | Descripción |
|---------|-------------|
| `index.html` | Landing corporativa con navbar superior, hero, servicios, beneficios, nosotros y contacto |
| `registro.html` | Registro de pacientes con formulario profesional |
| `login.html` | Inicio de sesión con diseño cuidado |
| `citas.html` | Panel del paciente: elegir especialidad, médico, fecha y horario libre |
| `cita-confirmada.html` | Vista de cita confirmada con detalle completo |
| `style.css` | CSS completo con estilo corporativo, glassmorphism y responsive |
| `app.js` | Lógica de frontend (API, selección de horarios, citas, historial) |
| `assets/boceto.png` | Tu imagen boceto usada en logo y landing |

## Características del diseño

- **Navbar superior** con teléfono, correo, login/registro y menú (igual que AZ Salud)
- **Hero** con título, descripción y CTAs principales
- **Sección de Servicios** con tarjetas (estilo productos de AZ Salud): Triaje, Monitoreo, Soporte Clínico, Agendamiento
- **Sección de Beneficios** dedicada a lo que brinda el negocio
- **Sección Nosotros** con descripción de la empresa
- **Sección Contacto** con formulario y datos de contacto
- **Footer institucional** con logo, enlaces, redes y contacto
- **Responsive**: adaptado a móviles y escritorio
- **Colores profesionales**: Azul médico + verde turquesa

## Cómo usarlo

1. Asegúrate de que el backend esté corriendo en `http://localhost:3000` (ver `backend_ejemplo/README.md`).
2. Sirve los archivos con un servidor local:
   ```bash
   # Desde la carpeta frontend
   python3 -m http.server 5500
   # o
   npx serve .
   ```
3. Abre `http://localhost:5500` en tu navegador.

## Flujo de uso

1. **Landing**: Navega por servicios, beneficios y contacto
2. **Registro**: Crea cuenta de paciente
3. **Login**: Accede a tu panel
4. **Mis Citas / Agendar Cita**:
   - Elige especialidad → se muestran médicos
   - Elige médico → se muestra formulario con fecha y horarios libres
   - Elige fecha y horario disponible → genera la cita
   - Ves la cita confirmada con detalle
5. **Historial**: Todas tus citas con estado y detalles

## API Base

El frontend consume `http://localhost:3000/api` por defecto. Ajusta `API_BASE` en `app.js` si tu backend corre en otro puerto.

---
*Diseñado para CogniCare AI — basado en tarea.pdf, T.1.1 Empresa que usa Inteligencia Artificial.pdf y el estilo corporativo de AZ Salud*