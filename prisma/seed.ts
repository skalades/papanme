import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import bcrypt from 'bcryptjs'

const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);
const prisma = new PrismaClient({ adapter })


async function main() {
  // ── Categories ───────────────────────────────────────────────────────────────
  const barberCat = await prisma.category.upsert({
    where: { id: 'barber-cat' },
    update: {},
    create: {
      id: 'barber-cat',
      name: 'Barbershop Lt. 1',
      description: 'Premium Barbershop for Men & Kids',
    },
  })

  const reflexCat = await prisma.category.upsert({
    where: { id: 'reflex-cat' },
    update: {},
    create: {
      id: 'reflex-cat',
      name: 'Reflexology Lt. 2',
      description: 'Family Reflexology & Body Massage',
    },
  })

  // ── Admin User ───────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('admin123', 12)
  await prisma.user.upsert({
    where: { email: 'admin@papanme.com' },
    update: {},
    create: {
      name: 'Admin PAPA & ME',
      email: 'admin@papanme.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  // ── Cashier User ──────────────────────────────────────────────────────────────
  const cashierPassword = await bcrypt.hash('kasir123', 12)
  await prisma.user.upsert({
    where: { email: 'kasir@papanme.com' },
    update: {},
    create: {
      name: 'Kasir PAPA & ME',
      email: 'kasir@papanme.com',
      password: cashierPassword,
      role: 'KASIR',
    },
  })

  // ── Barber Staff ─────────────────────────────────────────────────────────────
  const barberStaff = [
    { id: 'barber-staff-1', name: 'Iqbal', role: 'Barber' },
    { id: 'barber-staff-2', name: 'Rizal', role: 'Barber' },
    { id: 'barber-staff-3', name: 'Dani', role: 'Barber' },
  ]

  for (const s of barberStaff) {
    await prisma.staff.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        name: s.name,
        role: s.role,
        categoryId: barberCat.id,
        active: true,
      },
    })
  }

  // ── Reflexology Staff ────────────────────────────────────────────────────────
  const reflexStaff = [
    { id: 'reflex-staff-1', name: 'Sari', role: 'Therapist' },
    { id: 'reflex-staff-2', name: 'Dewi', role: 'Therapist' },
    { id: 'reflex-staff-3', name: 'Lina', role: 'Therapist' },
  ]

  for (const s of reflexStaff) {
    await prisma.staff.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        name: s.name,
        role: s.role,
        categoryId: reflexCat.id,
        active: true,
      },
    })
  }

  // ── Barber Services ───────────────────────────────────────────────────────────
  const barberServices = [
    { id: 'bs-01', name: 'Gentelman Cut', price: 35000, duration: 45 },
    { id: 'bs-02', name: 'Premium Cut', price: 40000, duration: 45 },
    { id: 'bs-03', name: 'Hair Tatto', price: 10000, duration: 20 },
    { id: 'bs-04', name: 'Kids Cut', price: 35000, duration: 30 },
    { id: 'bs-05', name: 'Gentlemen Shave', price: 30000, duration: 30 },
    { id: 'bs-06', name: 'Bread Time', price: 15000, duration: 20 },
    { id: 'bs-07', name: 'Creambath Kids', price: 45000, duration: 60 },
    { id: 'bs-08', name: 'Creambath', price: 50000, duration: 60 },
    { id: 'bs-09', name: 'Cat Rambut Hitam', price: 80000, duration: 90 },
    { id: 'bs-10', name: 'Jasa Cat Rambut Hitam', price: 60000, duration: 60 },
    { id: 'bs-11', name: 'Bleaching 1x', price: 50000, duration: 60 },
    { id: 'bs-12', name: 'Highlight', price: 170000, duration: 120 },
    { id: 'bs-13', name: 'Full Block', price: 300000, duration: 180 },
    { id: 'bs-14', name: '1/2 Full Block', price: 250000, duration: 150 },
    { id: 'bs-15', name: 'Coloring Tanpa Bleaching', price: 120000, duration: 90 },
    { id: 'bs-16', name: 'Black Mask', price: 30000, duration: 30 },
    { id: 'bs-17', name: 'Korean Mask', price: 35000, duration: 30 },
    { id: 'bs-18', name: 'Ear Candle', price: 30000, duration: 30 },
    { id: 'bs-19', name: 'Paket Sultan', price: 100000, duration: 90 },
  ]

  for (const s of barberServices) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        name: s.name,
        price: s.price,
        duration: s.duration,
        categoryId: barberCat.id,
      },
    })
  }

  // ── Reflexology Services ──────────────────────────────────────────────────────
  const reflexServices = [
    { id: 'rs-01', name: 'Thai Massage (90 Menit)', price: 120000, duration: 90 },
    { id: 'rs-02', name: 'Reflexology 60 Menit', price: 70000, duration: 60 },
    { id: 'rs-03', name: 'Reflexology 90 Menit', price: 90000, duration: 90 },
    { id: 'rs-04', name: 'Additional Time 30 Menit', price: 40000, duration: 30 },
    { id: 'rs-05', name: 'Foot scrub + Foot Mask', price: 50000, duration: 45 },
    { id: 'rs-06', name: 'Traditional Massage 60 Menit', price: 80000, duration: 60 },
    { id: 'rs-07', name: 'Traditional Massage 90 Menit', price: 100000, duration: 90 },
    { id: 'rs-08', name: 'Kombinasi', price: 95000, duration: 60 },
    { id: 'rs-09', name: 'Kids Massage (45 Menit)', price: 65000, duration: 45 },
    { id: 'rs-10', name: 'Paket Happy Kids', price: 110000, duration: 90 },
    { id: 'rs-11', name: 'Body Scrub + Body Mask + Mandi', price: 90000, duration: 75 },
    { id: 'rs-12', name: 'Paket 1', price: 135000, duration: 90 },
    { id: 'rs-13', name: 'Shiatsu', price: 70000, duration: 60 },
    { id: 'rs-14', name: 'Totok Aura', price: 50000, duration: 45 },
    { id: 'rs-15', name: 'Totok Aura + Masker Wajah', price: 80000, duration: 60 },
    { id: 'rs-16', name: 'Mandi Air Hangat', price: 25000, duration: 20 },
    { id: 'rs-17', name: 'Ear Candle', price: 30000, duration: 30 },
    { id: 'rs-18', name: '1X Treatment Pra Nikah', price: 325000, duration: 180 },
    { id: 'rs-19', name: '2X Treatment Pra Nikah', price: 625000, duration: 360 },
  ]

  for (const s of reflexServices) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        name: s.name,
        price: s.price,
        duration: s.duration,
        categoryId: reflexCat.id,
      },
    })
  }

  console.log('✅ Seeding finished.')
  console.log('   Admin login: admin@papanme.com / admin123')
  console.log('   Kasir login: kasir@papanme.com / kasir123')
  console.log(`   Barber staff: ${barberStaff.map(s => s.name).join(', ')}`)
  console.log(`   Reflex staff: ${reflexStaff.map(s => s.name).join(', ')}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
