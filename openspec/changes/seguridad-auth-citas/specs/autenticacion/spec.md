# Spec Delta: autenticacion

## Purpose

Define cómo los pacientes se registran, inician sesión y cierran sesión con identidades verificables, de modo que el resto del sistema pueda confiar en la identidad de cada petición.

## ADDED Requirements

### Requirement: Contraseñas almacenadas como hash
El sistema SHALL almacenar la contraseña de registro como un hash con sal, nunca como texto plano, en el campo `contrasena_hash`.

#### Scenario: Registro de un paciente nuevo
- **WHEN** se envía un registro con contraseña válida
- **THEN** `contrasena_hash` contiene un valor con formato `scrypt$<sal>$<hash>` que no permite recuperar la contraseña original

#### Scenario: Registro con campos obligatorios incompletos
- **WHEN** falta `nombre_completo`, `correo`, `contrasena` o `fecha_nacimiento`
- **THEN** el sistema responde `400` con `Faltan campos obligatorios` y no crea ningún usuario

### Requirement: Inicio de sesión emite un token de sesión
El sistema SHALL devolver un token opaco junto con los datos del usuario cuando las credenciales son correctas, y SHALL NOT devolver un token cuando no lo son.

#### Scenario: Credenciales correctas
- **WHEN** se envían `correo` y `contrasena` correctos a `/api/login`
- **THEN** la respuesta incluye `usuario` y un `token` aleatorio distinto de `demo-token`

#### Scenario: Credenciales incorrectas
- **WHEN** se envía una contraseña incorrecta
- **THEN** el sistema responde `401 Credenciales incorrectas` y no emite ningún token

### Requirement: Verificación de sesión en rutas protegidas
El sistema SHALL aceptar únicamente tokens emitidos y no caducados, y SHALL asociar cada petición válida con el usuario de la sesión.

#### Scenario: Token válido
- **WHEN** una petición protegida incluye `Authorization: Bearer <token emitido>`
- **THEN** el sistema identifica al usuario de la sesión y continúa con la petición

#### Scenario: Token ausente, falso o caducado
- **WHEN** una petición protegida no incluye token, incluye uno desconocido o ha superado su caducidad
- **THEN** el sistema responde `401` y no ejecuta la acción solicitada

### Requirement: Cierre de sesión
El sistema SHALL invalidar el token de sesión cuando el usuario cierra sesión.

#### Scenario: Cierre de sesión correcto
- **WHEN** se envía `POST /api/logout` con un token válido
- **THEN** el token deja de ser aceptado en peticiones posteriores

### Requirement: Orígenes permitidos
El sistema SHALL NOT aceptar peticiones de navegador procedentes de orígenes distintos de la aplicación local.

#### Scenario: Petición desde un origen externo
- **WHEN** una petición de navegador llega con `Origin` distinto de `http://localhost` o `http://127.0.0.1`
- **THEN** el navegador no puede leer la respuesta por la política CORS configurada
