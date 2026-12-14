# autenticacion Specification

## Purpose

La autenticación protege los datos educativos de CogniCare AI sin contraseñas reversibles y con sesiones verificables en el servidor.

## Requirements

### Requirement: Contraseñas con hash seguro

El sistema SHALL almacenar las contraseñas mediante hash `scrypt` con sal aleatoria y nunca en texto plano en `contrasena_hash`.

#### Scenario: Registro de un paciente

- **WHEN** un paciente se registra con contraseña válida
- **THEN** el valor guardado tiene el formato `scrypt$<sal>$<hash>` y la respuesta no expone el hash

### Requirement: Tokens de sesión opacos

Al iniciar sesión, el sistema SHALL generar un token opaco aleatorio vinculado al usuario en memoria, con caducidad de 2 horas.

#### Scenario: Login correcto

- **WHEN** el paciente envía correo y contraseña correctos a `POST /api/login`
- **THEN** recibe un token opaco de 64 caracteres hexadecimales asociado a su sesión

#### Scenario: Token inválido o caducado

- **WHEN** una ruta protegida recibe un token inexistente, caducado o inventado
- **THEN** el servidor responde `401` sin ejecutar la operación

### Requirement: Protección de rutas con identidad de sesión

El middleware de autenticación SHALL validar el token Bearer en el servidor y exponer la identidad autenticada como `req.usuario`.

#### Scenario: Petición autenticada

- **WHEN** una petición protegida incluye un token válido
- **THEN** el servidor procesa la operación usando el usuario de la sesión, no el enviado por el cliente

### Requirement: Cierre de sesión en el servidor

El sistema SHALL invalidar el token al cerrar sesión mediante `POST /api/logout`.

#### Scenario: Logout y reutilización del token

- **WHEN** el paciente cierra sesión y reutiliza el mismo token
- **THEN** el servidor responde `401`
