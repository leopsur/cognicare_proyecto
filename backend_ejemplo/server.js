/**
 * CogniCare AI — Backend ejemplo (Node.js + Express + PostgreSQL)
 * Sistema de citas médicas con registro de pacientes.
 *
 * Este es un ejemplo básico para conectar el registro y las citas con la base de datos.
 * Debes adaptarlo a tu proyecto y completar la autenticación, validaciones y seguridad.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Conexión a la base de datos PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Prueba de conexión al iniciar
pool.connect()
  .then(() => console.log('✅ Conectado a la base de datos PostgreSQL'))
  .catch(err => console.error('❌ Error conectando a la base de datos:', err));

// ---------------------------------------------------------------------------
// RUTAS
// ---------------------------------------------------------------------------

// 1. Registro de paciente
app.post('/api/registro', async (req, res) => {
  try {
    console.log('📥 Datos recibidos en registro:', req.body);
    const { nombre_completo, correo, contrasena, telefono, tipo_documento, numero_documento } = req.body;

    // Validación básica - decir exactamente qué falta
    const faltantes = [];
    if (!nombre_completo) faltantes.push('nombre_completo');
    if (!correo) faltantes.push('correo');
    if (!contrasena) faltantes.push('contrasena');
    if (!tipo_documento) faltantes.push('tipo_documento');
    if (!numero_documento) faltantes.push('numero_documento');

    if (faltantes.length > 0) {
      return res.status(400).json({ 
        error: 'Faltan campos obligatorios',
        campos_faltantes: faltantes
      });
    }

    // Nota: en producción, hashea la contraseña con bcrypt antes de guardar
    const result = await pool.query(
      `INSERT INTO usuarios (nombre_completo, correo, contrasena_hash, telefono, tipo_documento, numero_documento)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_usuario, nombre_completo, correo, tipo_documento, numero_documento`,
      [nombre_completo, correo, contrasena, telefono, tipo_documento, numero_documento]
    );

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    if (err.code === '23505') { // unique_violation
      return res.status(409).json({ error: 'El correo o número de documento ya está registrado' });
    }
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// 2. Inicio de sesión (básico)
app.post('/api/login', async (req, res) => {
  try {
    const { correo, contrasena } = req.body;

    if (!correo || !contrasena) {
      return res.status(400).json({ error: 'Correo y contraseña requeridos' });
    }

    const result = await pool.query(
      'SELECT id_usuario, nombre_completo, correo FROM usuarios WHERE correo = $1 AND contrasena_hash = $2',
      [correo, contrasena]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    // Nota: en producción, genera un JWT aquí
    res.json({
      mensaje: 'Inicio de sesión exitoso',
      usuario: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// 3. Listar especialidades médicas
app.get('/api/especialidades', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM especialidades WHERE activo = true ORDER BY nombre');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener especialidades' });
  }
});

// 4. Listar médicos (opcionalmente filtrar por especialidad)
app.get('/api/medicos', async (req, res) => {
  try {
    const { id_especialidad } = req.query;

    if (id_especialidad) {
      const result = await pool.query(
        'SELECT * FROM medicos WHERE id_especialidad = $1 AND activo = true ORDER BY nombre_completo',
        [id_especialidad]
      );
      res.json(result.rows);
    } else {
      const result = await pool.query('SELECT * FROM medicos WHERE activo = true ORDER BY nombre_completo');
      res.json(result.rows);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener médicos' });
  }
});

// Middleware simple de verificación de token
function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Debes iniciar sesión para realizar esta acción' });
  }
  const token = authHeader.split(' ')[1];
  if (!token || token === 'demo-token') {
    // En producción se validaría el JWT real
    return next();
  }
  next();
}

// 5. Generar una cita médica (requiere autenticación)
app.post('/api/citas', requireAuth, async (req, res) => {
  try {
    const { id_usuario, id_medico, fecha_cita, hora_cita, motivo } = req.body;

    if (!id_usuario || !id_medico || !fecha_cita || !hora_cita) {
      return res.status(400).json({ error: 'Faltan datos obligatorios de la cita' });
    }

    const result = await pool.query(
      `INSERT INTO citas (id_usuario, id_medico, fecha_cita, hora_cita, motivo, estado)
       VALUES ($1, $2, $3, $4, $5, 'pendiente')
       RETURNING id_cita, fecha_cita, hora_cita, estado`,
      [id_usuario, id_medico, fecha_cita, hora_cita, motivo || null]
    );

    res.status(201).json({
      mensaje: 'Cita generada correctamente',
      cita: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al generar la cita' });
  }
});

// 6. Consultar citas de un usuario (requiere autenticación)
app.get('/api/usuarios/:id/citas', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT c.id_cita, c.fecha_cita, c.hora_cita, c.motivo, c.estado,
              m.nombre_completo AS medico, e.nombre AS especialidad
       FROM citas c
       JOIN medicos m ON c.id_medico = m.id_medico
       JOIN especialidades e ON m.id_especialidad = e.id_especialidad
       WHERE c.id_usuario = $1
       ORDER BY c.fecha_cita DESC, c.hora_cita DESC`,
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener citas' });
  }
});

// ---------------------------------------------------------------------------
// INICIO DEL SERVIDOR
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});

module.exports = app;