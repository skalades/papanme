const { prisma } = require("./src/lib/prisma");
async function main() {
  console.log(Object.keys(prisma).filter(k => !k.startsWith("_")));
  process.exit(0);
}
main();
