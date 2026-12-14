# navegacion-responsive Specification

## Purpose

Definir el comportamiento observable de la cabecera de CogniCare AI en móvil y escritorio para que la navegación principal sea legible y operable sin desbordamientos.

## Requirements

### Requirement: Barra superior legible en móvil

En pantallas de hasta 768 px, la barra superior SHALL mostrar los datos de contacto y las acciones de acceso sin solapamientos ni desbordamiento horizontal.

#### Scenario: Cabecera en móvil estrecho

- **WHEN** la página se abre a 390 px de ancho
- **THEN** ubicación, teléfono y correo se leen en líneas separadas y los botones de acceso no se cortan

### Requirement: Menú móvil operable

El botón de hamburguesa SHALL abrir y cerrar el menú principal en pantallas de hasta 768 px y reflejar su estado con `aria-expanded`.

#### Scenario: Abrir y cerrar el menú

- **WHEN** la persona pulsa el botón de hamburguesa
- **THEN** el menú aparece sobre el contenido y `aria-expanded` pasa a `true`; al pulsar de nuevo o un enlace, el menú se cierra

### Requirement: Cabecera sin regresión en escritorio

En pantallas anchas, la cabecera SHALL conservar su disposición horizontal habitual.

#### Scenario: Cabecera en escritorio

- **WHEN** la página se abre a 1280 px de ancho
- **THEN** logo, menú y llamada a la acción aparecen en una sola fila y el botón de hamburguesa no se muestra
