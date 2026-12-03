/**
 * Conexión centralizada a PostgreSQL.
 *
 * - En Docker/local se usan DB_HOST, DB_PORT, DB_NAME, DB_USER y DB_PASSWORD.
 * - En Render (o cualquier hosting) se puede usar DATABASE_URL.
 * - DB_SSL=true activa SSL para bases de datos gestionadas que lo exijan.
 */

const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;
const usarSSL =
  process.env.DB_SSL === 'true' ||
  /sslmode=require/i.test(connectionString || '');

const config = connectionString
  ? { connectionString }
  : {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    };

if (usarSSL) {
  config.ssl = { rejectUnauthorized: false };
}

const pool = new Pool(config);

pool.on('error', (err) => {
  console.error('Error inesperado en el pool de PostgreSQL:', err);
});

module.exports = pool;
