import { prisma } from "./prisma";

/**
 * Centrally manages finding or creating a customer by phone/email.
 * Standardizes the email format to phone@papanme.com to prevent duplicates.
 */
export async function findOrCreateCustomer(name: string, phone: string) {
  const formattedPhone = phone.replace(/[^0-9]/g, "");
  const email = `${formattedPhone}@papanme.com`;

  let user = await prisma.user.findFirst({
    where: { email }
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        name,
        email,
        role: "CUSTOMER"
      }
    });
  } else if (name && !user.name) {
    // Update name if it was missing
    user = await prisma.user.update({
      where: { id: user.id },
      data: { name }
    });
  }

  return user;
}
