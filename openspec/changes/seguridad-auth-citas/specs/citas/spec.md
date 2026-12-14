# Spec: citas

## Requirements

### Requirement 1: Creación de citas por sesión
`POST /api/citas` registrará la cita asociándola al `id_usuario` autenticado en la sesión, ignorando cualquier parámetro de usuario enviado desde el cliente.

### Requirement 2: Aislamiento del historial de citas
`GET /api/usuarios/:id/citas` y `GET /api/mis-citas` devolverán únicamente las citas del usuario autenticado, respondiendo con código `403` si se intenta acceder a otro usuario.
