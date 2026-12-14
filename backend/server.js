/**
 * CogniCare AI — API REST (Node.js + Express + PostgreSQL)
 * Sistema educativo de citas médicas con autenticación scrypt y sesiones opacas.
 */

require('dotenv').config();
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------------
// CONFIGURACIÓN DE SEGURIDAD
// ---------------------------------------------------------------------------

const SESSION_TTL_MINUTES = Number(process.env.SESSION_TTL_MINUTES || 120);
const SESSION_TTL_MS = (Number.isFinite(SESSION_TTL_MINUTES) && SESSION_TTL_MINUTES > 0 ? SESSION_TTL_MINUTES : 120) * 60 * 1000;

// Orígenes permitidos por CORS. En Render se puede sobreescribir con CORS_ORIGIN.
const ORIGENES_PERMITIDOS = new Set(
  (process.env.CORS_ORIGIN ||
    'http://localhost:8080,http://127.0.0.1:8080,http://localhost:5500,http://127.0.0.1:5500,https://cognicare-leopsur-frontend.onrender.com'
  )
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean)
);

// token opaco -> { id_usuario, nombre_completo, correo, expira }
const sesiones = new Map();

function hashearContrasena(contrasena) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(contrasena, sal, 64).toString('hex');
  return `scrypt$${sal}$${hash}`;
}

function esHashScrypt(almacenado) {
  return typeof almacenado === 'string' && almacenado.startsWith('scrypt$') && almacenado.split('$').length === 3;
}

function verificarContrasena(contrasena, almacenado) {
  if (!esHashScrypt(almacenado)) return false;
  const [, sal, hashHex] = almacenado.split('$');
  const hashCalculado = crypto.scryptSync(contrasena, sal, 64);
  const hashGuardado = Buffer.from(hashHex, 'hex');
  if (hashGuardado.length !== hashCalculado.length) return false;
  return crypto.timingSafeEqual(hashGuardado, hashCalculado);
}

function crearToken() {
  return crypto.randomBytes(32).toString('hex');
}

function limpiarSesionesExpiradas() {
  const ahora = Date.now();
  for (const [token, sesion] of sesiones.entries()) {
    if (sesion.expira <= ahora) sesiones.delete(token);
  }
}

setInterval(limpiarSesionesExpiradas, Math.min(SESSION_TTL_MS, 15 * 60 * 1000)).unref();

// Middleware
app.use(
  cors({
    origin(origin, callback) {
      // Las herramientas locales (curl, health checks de Render) no envían Origin.
      if (!origin || ORIGENES_PERMITIDOS.has(origin)) return callback(null, true);
      return callback(null, false);
    }
  })
);
app.use(express.json());

// Prueba de conexión al iniciar
pool
  .query('SELECT 1')
  .then(() => console.log('✅ Conectado a la base de datos PostgreSQL'))
  .catch((err) => console.error('❌ Error conectando a la base de datos:', err.message));

// ---------------------------------------------------------------------------
// AUTENTICACIÓN
// ---------------------------------------------------------------------------

function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Debes iniciar sesión para realizar esta acción' });
  }

  const token = authHeader.slice(7).trim();
  const sesion = token ? sesiones.get(token) : null;

  if (!sesion) {
    return res.status(401).json({ error: 'Sesión no válida o caducada' });
  }

  if (sesion.expira <= Date.now()) {
    sesiones.delete(token);
    return res.status(401).json({ error: 'Sesión caducada' });
  }

  req.usuario = {
    id_usuario: sesion.id_usuario,
    nombre_completo: sesion.nombre_completo,
    correo: sesion.correo
  };
  req.token = token;
  next();
}

// ---------------------------------------------------------------------------
// RUTAS
// ---------------------------------------------------------------------------

// 1. Registro de paciente
app.post('/api/registro', async (req, res) => {
  try {
    const { nombre_completo, correo, contrasena, telefono, fecha_nacimiento } = req.body || {};

    // Validación: nombre, correo, contraseña y fecha de nacimiento obligatorios
    if (!nombre_completo || !correo || !contrasena || !fecha_nacimiento) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    const correoNormalizado = String(correo).trim().toLowerCase();
    const contrasenaHash = hashearContrasena(String(contrasena));

    const result = await pool.query(
      `INSERT INTO usuarios (nombre_completo, correo, contrasena_hash, telefono, fecha_nacimiento)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id_usuario, nombre_completo, correo, telefono, fecha_nacimiento`,
      [String(nombre_completo).trim(), correoNormalizado, contrasenaHash, telefono || null, fecha_nacimiento]
    );

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: result.rows[0]
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }
    console.error('Error en /api/registro:', err.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// 2. Inicio de sesión
app.post('/api/login', async (req, res) => {
  try {
    const { correo, contrasena } = req.body || {};

    if (!correo || !contrasena) {
      return res.status(400).json({ error: 'Correo y contraseña requeridos' });
    }

    const correoNormalizado = String(correo).trim().toLowerCase();
    const result = await pool.query(
      `SELECT id_usuario, nombre_completo, correo, contrasena_hash
       FROM usuarios
       WHERE correo = $1 AND activo = true`,
      [correoNormalizado]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const usuario = result.rows[0];
    let contrasenaValida = verificarContrasena(String(contrasena), usuario.contrasena_hash);

    // Migración transparente de usuarios antiguos que guardaban texto plano.
    if (!contrasenaValida && !esHashScrypt(usuario.contrasena_hash) && usuario.contrasena_hash === String(contrasena)) {
      contrasenaValida = true;
      const nuevoHash = hashearContrasena(String(contrasena));
      await pool.query('UPDATE usuarios SET contrasena_hash = $1, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id_usuario = $2', [
        nuevoHash,
        usuario.id_usuario
      ]);
    }

    if (!contrasenaValida) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const token = crearToken();
    sesiones.set(token, {
      id_usuario: usuario.id_usuario,
      nombre_completo: usuario.nombre_completo,
      correo: usuario.correo,
      expira: Date.now() + SESSION_TTL_MS
    });

    res.json({
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre_completo: usuario.nombre_completo,
        correo: usuario.correo
      }
    });
  } catch (err) {
    console.error('Error en /api/login:', err.message);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// 3. Cierre de sesión
app.post('/api/logout', requireAuth, (req, res) => {
  sesiones.delete(req.token);
  res.json({ mensaje: 'Sesión cerrada correctamente' });
});

// 4. Listar especialidades médicas
app.get('/api/especialidades', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM especialidades WHERE activo = true ORDER BY nombre');
    res.json(result.rows);
  } catch (err) {
    console.error('Error en /api/especialidades:', err.message);
    res.status(500).json({ error: 'Error al obtener especialidades' });
  }
});

// 5. Listar médicos (opcionalmente filtrar por especialidad)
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
    console.error('Error en /api/medicos:', err.message);
    res.status(500).json({ error: 'Error al obtener médicos' });
  }
});

// 6. Generar una cita médica (requiere autenticación)
app.post('/api/citas', requireAuth, async (req, res) => {
  try {
    const { id_medico, fecha_cita, hora_cita, motivo } = req.body || {};

    if (!id_medico || !fecha_cita || !hora_cita) {
      return res.status(400).json({ error: 'Faltan datos obligatorios de la cita' });
    }

    // La identidad SIEMPRE sale de la sesión; se ignora cualquier id_usuario del cliente.
    const id_usuario = req.usuario.id_usuario;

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
    console.error('Error en /api/citas:', err.message);
    res.status(500).json({ error: 'Error al generar la cita' });
  }
});

async function consultarCitasDeUsuario(idUsuario) {
  const result = await pool.query(
    `SELECT c.id_cita, c.id_medico, c.fecha_cita, c.hora_cita, c.motivo, c.estado,
            m.nombre_completo AS medico, e.nombre AS especialidad
     FROM citas c
     JOIN medicos m ON c.id_medico = m.id_medico
     JOIN especialidades e ON m.id_especialidad = e.id_especialidad
     WHERE c.id_usuario = $1
     ORDER BY c.fecha_cita DESC, c.hora_cita DESC`,
    [idUsuario]
  );
  return result.rows;
}

// 7. Consultar las citas del usuario autenticado
app.get('/api/mis-citas', requireAuth, async (req, res) => {
  try {
    const citas = await consultarCitasDeUsuario(req.usuario.id_usuario);
    res.json(citas);
  } catch (err) {
    console.error('Error en /api/mis-citas:', err.message);
    res.status(500).json({ error: 'Error al obtener citas' });
  }
});

// 8. Consultar citas por id (solo el propio usuario; 403 si intenta ver otro)
app.get('/api/usuarios/:id/citas', requireAuth, async (req, res) => {
  try {
    const idSolicitado = Number(req.params.id);
    if (!Number.isInteger(idSolicitado) || idSolicitado !== req.usuario.id_usuario) {
      return res.status(403).json({ error: 'No puedes consultar las citas de otro usuario' });
    }

    const citas = await consultarCitasDeUsuario(req.usuario.id_usuario);
    res.json(citas);
  } catch (err) {
    console.error('Error en /api/usuarios/:id/citas:', err.message);
    res.status(500).json({ error: 'Error al obtener citas' });
  }
});

// ---------------------------------------------------------------------------
// INICIO DEL SERVIDOR
// ---------------------------------------------------------------------------

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;
