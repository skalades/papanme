const mysql = require('mysql2/promise');
require('dotenv').config();

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error("DATABASE_URL is not defined in .env");
  process.exit(1);
}

// Simple parsing that handles most MySQL URLs
const url = new URL(dbUrl.replace("mysql://", "http://")); // URL parser works better with http protocol
const config = {
  user: url.username,
  password: url.password,
  host: url.hostname,
  port: url.port || 3306,
  database: url.pathname.replace("/", "")
};

async function seed() {
  const conn = await mysql.createConnection(config);
  console.log('Connected to MySQL.');
  try {
    // 1. Categories (Ensure they exist)
    await conn.execute('INSERT IGNORE INTO Category (id, name, description) VALUES (?, ?, ?)',
      ['barber-cat', 'Barbershop Lt. 1', 'Premium Barbershop for Men & Kids']);
    await conn.execute('INSERT IGNORE INTO Category (id, name, description) VALUES (?, ?, ?)',
      ['reflex-cat', 'Reflexology Lt. 2', 'Family Reflexology & Body Massage']);

    // 2. Clear existing services to avoid duplicates
    await conn.execute('DELETE FROM Service');

    const services = [
      // Barbershop
      ['BC-1', 'Gentleman Cut', 'Hair Consultant, Potong Rambut, Hot Towel, Pijat, Tonic, Pomade - Tanpa Keramas', 35000, 45, 'barber-cat'],
      ['BC-2', 'Premium Cut', 'Hair Consultant, Potong Rambut, Hot Towel, Pijat, Tonic, Pomade, Keramas - Free Hot Chocolate', 40000, 60, 'barber-cat'],
      ['BC-3', 'Hair Tatto', '', 10000, 15, 'barber-cat'],
      ['BC-4', 'Kids Cut', '', 35000, 30, 'barber-cat'],
      ['BC-5', 'Gentlemen Shave', '', 30000, 30, 'barber-cat'],
      ['BC-6', 'Bread Time', '', 15000, 15, 'barber-cat'],
      ['BC-7', 'Creambath Kids', 'Sampai usia 9 Tahun', 45000, 45, 'barber-cat'],
      ['BC-8', 'Creambath', '', 50000, 45, 'barber-cat'],
      ['BC-9', 'Cat Rambut Hitam', '', 80000, 60, 'barber-cat'],
      ['BC-10', 'Jasa Cat Rambut Hitam', '', 60000, 45, 'barber-cat'],
      ['BC-11', 'Bleaching 1x', '', 50000, 45, 'barber-cat'],
      ['BC-12', 'Highlight', '', 170000, 90, 'barber-cat'],
      ['BC-13', 'Full Block', 'Bleaching + Coloring', 300000, 120, 'barber-cat'],
      ['BC-14', '1/2 Full Block', '', 250000, 90, 'barber-cat'],
      ['BC-15', 'Coloring Tanpa Bleaching', '', 120000, 60, 'barber-cat'],
      ['BC-16', 'Black Mask', '', 30000, 20, 'barber-cat'],
      ['BC-17', 'Korean Mask', '', 35000, 20, 'barber-cat'],
      ['BC-18', 'Ear Candle', '', 30000, 20, 'barber-cat'],
      ['BC-19', 'Paket Sultan', 'Premium Cut + Black Mask + Ear Candle', 100000, 90, 'barber-cat'],

      // Reflexology
      ['RC-1', 'Thai Massage (90 Menit)', 'New Treatment', 120000, 90, 'reflex-cat'],
      ['RC-2', 'Reflexology 60 Menit', 'Kaki + Punggung + Kepala + Free Wedang Jahe', 70000, 60, 'reflex-cat'],
      ['RC-3', 'Reflexology 90 Menit', 'Kaki + Tangan + Punggung + Kepala + Free Wedang Jahe', 90000, 90, 'reflex-cat'],
      ['RC-4', 'Additional Time 30 Menit', '', 40000, 30, 'reflex-cat'],
      ['RC-5', 'Foot scrub + Foot Mask', '', 50000, 30, 'reflex-cat'],
      ['RC-6', 'Traditional Massage 60 Menit', '', 80000, 60, 'reflex-cat'],
      ['RC-7', 'Traditional Massage 90 Menit', '', 100000, 90, 'reflex-cat'],
      ['RC-8', 'Kombinasi', 'Refleksi + Full Massage 60 Menit', 95000, 60, 'reflex-cat'],
      ['RC-9', 'Kids Massage (45 Menit)', 'Usia Diatas 5 - 9 Tahun', 65000, 45, 'reflex-cat'],
      ['RC-10', 'Paket Happy Kids', 'Massage 30 Menit + Body Scrub + Masker + Mandi', 110000, 60, 'reflex-cat'],
      ['RC-11', 'Body Scrub + Body Mask + Mandi', '', 90000, 60, 'reflex-cat'],
      ['RC-12', 'Paket 1', 'Massage 30 Menit + Body Scrub + Body Mask + Mandi', 135000, 90, 'reflex-cat'],
      ['RC-13', 'Shiatsu', '', 70000, 60, 'reflex-cat'],
      ['RC-14', 'Totok Aura', '', 50000, 45, 'reflex-cat'],
      ['RC-15', 'Totok Aura + Masker Wajah', '', 80000, 60, 'reflex-cat'],
      ['RC-16', 'Mandi Air Hangat', '', 25000, 20, 'reflex-cat'],
      ['RC-17', 'Ear Candle', '', 30000, 30, 'reflex-cat'],
      ['RC-18', '1X Treatment Pra Nikah', '', 325000, 180, 'reflex-cat'],
      ['RC-19', '2X Treatment Pra Nikah', '', 625000, 360, 'reflex-cat'],
    ];

    for (const s of services) {
      await conn.execute('INSERT INTO Service (id, name, description, price, duration, categoryId) VALUES (?, ?, ?, ?, ?, ?)', s);
    }
    console.log(`Successfully seeded ${services.length} services.`);
  } catch (err) { console.error('Error seeding:', err); } finally { await conn.end(); }
}
seed();
