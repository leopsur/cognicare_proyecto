# citas Specification

## Purpose

Las citas pertenecen al paciente autenticado: solo su sesión puede crearlas y consultarlas.

## Requirements

### Requirement: Creación de citas por sesión

`POST /api/citas` SHALL registrar la cita asociándola al `id_usuario` autenticado en la sesión e ignorar cualquier parámetro de usuario enviado desde el cliente.

#### Scenario: Intento de suplantación en el cuerpo

- **WHEN** un paciente autenticado envía en el cuerpo el `id_usuario` de otro paciente
- **THEN** la cita queda asociada al usuario de la sesión solicitante

### Requirement: Aislamiento del historial de citas

`GET /api/mis-citas` y `GET /api/usuarios/:id/citas` SHALL devolver únicamente las citas del usuario autenticado, respondiendo `403` si se intenta acceder a otro usuario.

#### Scenario: Acceso al propio historial

- **WHEN** el paciente consulta su historial con su token válido
- **THEN** recibe únicamente sus citas

#### Scenario: Acceso al historial de otro paciente

- **WHEN** el paciente pide el historial de otro `id_usuario` con su token
- **THEN** el servidor responde `403 Forbidden`
