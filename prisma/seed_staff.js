const mysql = require('mysql2/promise');
require('dotenv').config();

const dbUrl = process.env.DATABASE_URL;
const urlParts = dbUrl.match(/mysql:\/\/([^:]+):?([^@]*)@([^:]+):?(\d*)\/(.+)/);
const config = {
  user: urlParts[1],
  password: urlParts[2], host: urlParts[3], port: urlParts[4] || 3306, database: urlParts[5]
};

async function seedStaff() {
  const conn = await mysql.createConnection(config);
  try {
    const staff = [
      ['s1', 'Anto', 'Barber', 'barber-cat', true],
      ['s2', 'Bambang', 'Barber', 'barber-cat', true],
      ['s3', 'Rizky', 'Barber', 'barber-cat', true],
      ['s4', 'Citra', 'Therapist', 'reflex-cat', true],
      ['s5', 'Dewi', 'Therapist', 'reflex-cat', true],
      ['s6', 'Eka', 'Therapist', 'reflex-cat', true],
    ];

    for (const [id, name, role, catId, active] of staff) {
      await conn.execute('INSERT IGNORE INTO Staff (id, name, role, categoryId, active) VALUES (?, ?, ?, ?, ?)', [id, name, role, catId, active]);
    }
    console.log(`Successfully seeded ${staff.length} real staff members.`);
  } catch (err) { console.error(err); } finally { await conn.end(); }
}
seedStaff();
