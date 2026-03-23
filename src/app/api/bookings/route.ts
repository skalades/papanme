import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findOrCreateCustomer } from "@/lib/customers";

export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        customer: true,
        service: { include: { category: true } },
        staff: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { staffId, serviceId, date, startTime, totalAmount, name, phone } = body;

    if (!serviceId || !date || !startTime || !totalAmount || !name || !phone) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find or create customer using central utility
    const user = await findOrCreateCustomer(name, phone);

    const booking = await prisma.booking.create({
      data: {
        customerId: user.id,
        staffId: staffId || null,
        serviceId,
        date: new Date(date),
        startTime,
        endTime: startTime,
        totalAmount,
        status: "PENDING"
      }
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
