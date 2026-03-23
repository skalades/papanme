import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findOrCreateCustomer } from "@/lib/customers";
import { auth } from "@/auth";

export async function POST(request: Request) {
  try {
    const session = await auth();
    const user = session?.user as any;
    if (!user?.id || !['SUPER_ADMIN', 'ADMIN', 'KASIR'].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { serviceId, staffId, customerName, customerPhone, totalAmount } = body;

    if (!serviceId || !staffId || !customerName) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find or create walk-in customer using central utility
    const customer = await findOrCreateCustomer(customerName, customerPhone || "0000000000");

    // Get current time for start/end
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    // Create booking specifically for walk-in
    const booking = await prisma.booking.create({
      data: {
        customerId: customer.id,
        staffId,
        serviceId,
        date: now,
        startTime: timeStr,
        endTime: timeStr,
        totalAmount: Number(totalAmount),
        status: "CONFIRMED" // Arrived & Waiting (Antrian)
      },
      include: {
        customer: {
          include: {
            loyaltyPoints: true
          }
        },
        service: true,
        staff: true
      }
    });

    return NextResponse.json(booking);
  } catch (error: any) {
    console.error("Error creating walk-in booking:", error);
    return NextResponse.json({ error: error.message || "Failed to create walk-in booking" }, { status: 500 });
  }
}
