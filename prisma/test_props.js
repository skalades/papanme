const { PrismaClient } = require('@prisma/client');

try {
  const client = new PrismaClient({});
  console.log("Success with {}");
} catch (e) {
  console.log('Error 1:', e.message);
}

try {
  const client2 = new PrismaClient({ log: ['info'] });
  console.log("Success with log options");
} catch (e) {
  console.log('Error 2:', e.message);
}
