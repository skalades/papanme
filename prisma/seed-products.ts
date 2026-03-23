import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";

dotenv.config();

const url = process.env.DATABASE_URL as string;
const adapter = new PrismaMariaDb(url);
const prisma = new PrismaClient({ adapter });

async function main() {
  const products = [
    { name: "Pomade Gold Edition", price: 150000, stock: 20, unit: "BTL" },
    { name: "Beard Oil Premium", price: 125000, stock: 15, unit: "BTL" },
    { name: "Hair Tonic Special", price: 85000, stock: 10, unit: "BTL" },
    { name: "Aftershave Luxury", price: 210000, stock: 5, unit: "BTL" },
    { name: "Razor Blades Pro", price: 5000, stock: 100, unit: "PCS" },
  ];

  console.log("Seeding products...");
  for (const product of products) {
    const id = `seed-${product.name.replace(/\s+/g, '-').toLowerCase()}`;
    await prisma.product.upsert({
      where: { id },
      update: product,
      create: {
        id,
        ...product,
      },
    });
  }
  console.log("Seeding completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
