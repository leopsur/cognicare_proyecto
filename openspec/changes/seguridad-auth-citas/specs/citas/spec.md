# Spec Delta: citas

## Purpose

Define quién puede crear y consultar citas médicas, garantizando que cada cita pertenezca al paciente autenticado y que el historial no pueda consultarse suplantando a otro usuario.

## ADDED Requirements

### Requirement: La creación de citas usa la identidad de la sesión
El sistema SHALL obtener `id_usuario` de la sesión autenticada y SHALL NOT confiar en el `id_usuario` enviado por el cliente.

#### Scenario: Cita creada con el identificador propio
- **WHEN** un paciente autenticado envía `id_medico`, `fecha_cita` y `hora_cita` válidos
- **THEN** la cita se guarda asociada al usuario de la sesión con estado `pendiente`

#### Scenario: Petición con identificador ajeno
- **WHEN** el cuerpo de la petición incluye un `id_usuario` distinto al de la sesión
- **THEN** el sistema ignora ese valor y la cita creada pertenece al usuario autenticado

### Requirement: El historial solo expone las citas del usuario autenticado
El sistema SHALL devolver únicamente las citas del usuario de la sesión al consultar el historial.

#### Scenario: Historial con el identificador propio
- **WHEN** un paciente autenticado consulta `GET /api/usuarios/:id/citas` con su propio `:id`
- **THEN** la respuesta contiene solo sus citas, con médico y especialidad

#### Scenario: Historial con identificador ajeno
- **WHEN** un paciente autenticado consulta `GET /api/usuarios/:id/citas` con el `:id` de otro usuario
- **THEN** el sistema responde `403` y no devuelve las citas de ese usuario

#### Scenario: Historial mediante la ruta alias
- **WHEN** un paciente autenticado consulta `GET /api/mis-citas`
- **THEN** la respuesta es la misma que con su identificador en `/api/usuarios/:id/citas`

### Requirement: Las citas requieren sesión
El sistema SHALL rechazar cualquier consulta o creación de citas sin una sesión válida.

#### Scenario: Petición sin sesión
- **WHEN** se intenta crear o consultar citas sin token de sesión válido
- **THEN** el sistema responde `401` y no accede a los datos de citas
