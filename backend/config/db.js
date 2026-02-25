const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Helper to match mysql2's [rows] pattern — pg returns { rows, rowCount }
// We export a query wrapper so controllers can do: const { rows } = await db.query(...)
module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
