const { prisma } = require("./src/lib/prisma");

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'kasir@papanme.com' }
  });
  console.log('User found:', user ? { id: user.id, email: user.email, role: user.role } : 'None');
  process.exit(0);
}

main();
