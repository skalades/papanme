import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import bcrypt from 'bcryptjs'

const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);
const prisma = new PrismaClient({ adapter })

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'kasir@papanme.com' }
  });
  
  if (!user) {
    console.log('❌ User not found');
  } else {
    console.log('✅ User found:', { id: user.id, email: user.email, role: user.role });
    const isValid = await bcrypt.compare('kasir123', user.password!);
    console.log('✅ Password "kasir123" valid:', isValid);
  }
  process.exit(0);
}

main();
