# Backend Ejemplo — CogniCare AI Citas Médicas

## Instalación rápida

1. Copia el archivo de entorno:
   ```bash
   cp .env.example .env
   ```

2. Edita `.env` con tus credenciales de PostgreSQL y API Keys.

3. Instala dependencias:
   ```bash
   npm install
   ```

4. Crea la base de datos y ejecuta el esquema:
   ```bash
   createdb cognicare_citas
   psql -d cognicare_citas -f ../base_datos_cognicare.sql
   ```

5. Inicia el servidor:
   ```bash
   npm start
   ```

El servidor quedará en `http://localhost:3000`.

## Rutas principales

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/registro` | Registrar paciente |
| POST | `/api/login` | Iniciar sesión |
| GET | `/api/especialidades` | Listar especialidades |
| GET | `/api/medicos` | Listar médicos |
| POST | `/api/citas` | Generar cita médica |
| GET | `/api/usuarios/:id/citas` | Citas de un usuario |

> ⚠️ Este es un ejemplo educativo. Para producción, añade hash de contraseñas (bcrypt), autenticación JWT, validación de datos y manejo de errores más robusto.