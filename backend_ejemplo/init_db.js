/**
 * Inicialización automática de la base de datos para hosting.
 *
 * Render crea la base de datos vacía, pero no ejecuta los scripts SQL del
 * repositorio. Este script comprueba si existe la tabla `usuarios` y, si no
 * existe, ejecuta `base_datos_cognicare.sql` una sola vez.
 *
 * Es idempotente: si la base ya está inicializada, no hace nada.
 */

const fs = require('fs');
const path = require('path');
const pool = require('./db');

const SQL_CANDIDATOS = [
  path.join(__dirname, '..', 'base_datos_cognicare.sql'), // Render: raíz del repo
  path.join(__dirname, 'base_datos_cognicare.sql'), // Docker con volumen
  path.join(__dirname, 'sql', 'base_datos_cognicare.sql'), // Copia local opcional
];
const SQL_PATH =
  process.env.SQL_INIT_FILE ||
  SQL_CANDIDATOS.find((ruta) => fs.existsSync(ruta)) ||
  SQL_CANDIDATOS[0];
const MAX_INTENTOS = 15;
const ESPERA_MS = 2000;

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function conectarConReintentos() {
  for (let intento = 1; intento <= MAX_INTENTOS; intento += 1) {
    try {
      await pool.query('SELECT 1');
      console.log('✅ Base de datos accesible');
      return;
    } catch (err) {
      if (intento === MAX_INTENTOS) {
        throw err;
      }
      console.log(
        `⏳ Base de datos no disponible (intento ${intento}/${MAX_INTENTOS}). Reintentando en ${ESPERA_MS / 1000}s...`
      );
      await esperar(ESPERA_MS);
    }
  }
}

async function inicializar() {
  await conectarConReintentos();

  const { rows } = await pool.query(
    "SELECT to_regclass('public.usuarios') AS tabla"
  );

  if (rows[0].tabla) {
    console.log('✅ La base de datos ya estaba inicializada');
    return;
  }

  if (!fs.existsSync(SQL_PATH)) {
    throw new Error(`No se encontró el archivo SQL: ${SQL_PATH}`);
  }

  const sql = fs.readFileSync(SQL_PATH, 'utf8');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('✅ Esquema y datos iniciales creados correctamente');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

inicializar()
  .catch((err) => {
    console.error('❌ Error inicializando la base de datos:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
