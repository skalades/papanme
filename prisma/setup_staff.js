const mysql = require('mysql2/promise');
require('dotenv').config();

const dbUrl = process.env.DATABASE_URL;
const urlParts = dbUrl.match(/mysql:\/\/([^:]+):?([^@]*)@([^:]+):?(\d*)\/(.+)/);
const config = {
  user: urlParts[1],
  password: urlParts[2], host: urlParts[3], port: urlParts[4] || 3306, database: urlParts[5]
};

async function setup() {
  const conn = await mysql.createConnection(config);
  try {
    // Create a placeholder staff for web bookings
    await conn.execute('INSERT IGNORE INTO Staff (id, name, role, categoryId, active) VALUES (?, ?, ?, ?, ?)',
      ['placeholder-staff', 'TBA (Sistem)', 'System', 'barber-cat', true]);
    console.log('Placeholder staff created.');
  } catch (err) { console.error(err); } finally { await conn.end(); }
}
setup();
