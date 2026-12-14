# Spec: autenticacion

## Requirements

### Requirement 1: Contraseñas con hash seguro
El sistema debe almacenar las contraseñas de los usuarios mediante hash `scrypt` con sal aleatoria, evitando texto plano en `contrasena_hash`.

### Requirement 2: Tokens de sesión opacos
Al iniciar sesión (`POST /api/login`), el servidor generará un token opaco aleatorio vinculado al usuario en memoria y con caducidad de 2 horas.

### Requirement 3: Protección de rutas
El middleware `requireAuth` validará el token Bearer en el servidor y expondrá `req.usuario`.
