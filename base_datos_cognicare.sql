-- ============================================================================
-- CogniCare AI — Esquema de Base de Datos para Sistema de Citas Médicas
-- Gestión de registros de pacientes y generación de citas
-- Basado en el documento "T.1.1 Empresa que usa Inteligencia Artificial"
-- Compatible con PostgreSQL
-- ============================================================================

-- Crear base de datos (ejecutar una sola vez)
-- CREATE DATABASE cognicare_citas;
-- \c cognicare_citas

-- ------------------------------------------------------------
-- Tabla: especialidades médicas
-- ------------------------------------------------------------
CREATE TABLE especialidades (
    id_especialidad SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Tabla: médicos
-- ------------------------------------------------------------
CREATE TABLE medicos (
    id_medico SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    id_especialidad INTEGER REFERENCES especialidades(id_especialidad),
    numero_cedula VARCHAR(50) UNIQUE,
    activo BOOLEAN DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Tabla: usuarios / pacientes
-- ------------------------------------------------------------
CREATE TABLE usuarios (
    id_usuario SERIAL PRIMARY KEY,
    nombre_completo VARCHAR(200) NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    contrasena_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    fecha_nacimiento DATE,
    genero VARCHAR(20),
    tipo_documento VARCHAR(20),
    numero_documento VARCHAR(50) UNIQUE,
    activo BOOLEAN DEFAULT TRUE,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Tabla: disponibilidad de médicos (horarios)
-- ------------------------------------------------------------
CREATE TABLE disponibilidad (
    id_disponibilidad SERIAL PRIMARY KEY,
    id_medico INTEGER REFERENCES medicos(id_medico) ON DELETE CASCADE,
    dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 1 AND 7), -- 1=Lunes, 7=Domingo
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    duracion_cita_minutos INTEGER DEFAULT 30,
    activo BOOLEAN DEFAULT TRUE
);

-- ------------------------------------------------------------
-- Tabla: citas médicas
-- ------------------------------------------------------------
CREATE TABLE citas (
    id_cita SERIAL PRIMARY KEY,
    id_usuario INTEGER REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    id_medico INTEGER REFERENCES medicos(id_medico) ON DELETE CASCADE,
    fecha_cita DATE NOT NULL,
    hora_cita TIME NOT NULL,
    motivo TEXT,
    estado VARCHAR(30) DEFAULT 'pendiente', -- pendiente, confirmada, completada, cancelada
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Tabla: historial médico de citas
-- ------------------------------------------------------------
CREATE TABLE historial_citas (
    id_historial SERIAL PRIMARY KEY,
    id_cita INTEGER REFERENCES citas(id_cita) ON DELETE CASCADE,
    diagnostico TEXT,
    receta TEXT,
    notas TEXT,
    id_medico INTEGER REFERENCES medicos(id_medico),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Tabla: notificaciones
-- ------------------------------------------------------------
CREATE TABLE notificaciones (
    id_notificacion SERIAL PRIMARY KEY,
    id_usuario INTEGER REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    tipo VARCHAR(50), -- cita_confirmada, recordatorio, cancelacion
    mensaje TEXT,
    leida BOOLEAN DEFAULT FALSE,
    fecha_envio TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Índices para optimizar consultas frecuentes
-- ------------------------------------------------------------
CREATE INDEX idx_citas_usuario ON citas(id_usuario);
CREATE INDEX idx_citas_medico ON citas(id_medico);
CREATE INDEX idx_citas_fecha ON citas(fecha_cita);
CREATE INDEX idx_disponibilidad_medico ON disponibilidad(id_medico);
CREATE INDEX idx_usuarios_correo ON usuarios(correo);

-- ------------------------------------------------------------
-- Datos de ejemplo (semilla)
-- ------------------------------------------------------------

INSERT INTO especialidades (nombre, descripcion) VALUES
('Medicina General', 'Atención primaria y chequeos generales'),
('Cardiología', 'Especialidad en corazón y sistema circulatorio'),
('Dermatología', 'Cuidado de la piel, cabello y uñas'),
('Pediatría', 'Atención médica para niños y adolescentes'),
('Ginecología', 'Salud reproductiva femenina'),
('Traumatología', 'Huesos, articulaciones y sistema locomotor');

INSERT INTO medicos (nombre_completo, correo, telefono, id_especialidad, numero_cedula) VALUES
('Dr. Carlos Mendoza', 'c.mendoza@cognicare.ai', '555-0101', 1, 'CED-001'),
('Dra. Ana López', 'a.lopez@cognicare.ai', '555-0102', 2, 'CED-002'),
('Dr. Luis Ramírez', 'l.ramirez@cognicare.ai', '555-0103', 3, 'CED-003'),
('Dra. Sofía Castro', 's.castro@cognicare.ai', '555-0104', 4, 'CED-004'),
('Dr. Mateo Ruiz', 'm.ruiz@cognicare.ai', '555-0105', 5, 'CED-005'),
('Dra. Elena Gómez', 'e.gomez@cognicare.ai', '555-0106', 6, 'CED-006');

-- ------------------------------------------------------------
-- Fin del esquema
-- ============================================================================