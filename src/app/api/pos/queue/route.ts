import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await prisma.booking.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay
        },
        status: {
          in: ['PENDING', 'CONFIRMED', 'SERVING', 'FINISHED']
        }
      },
      include: {
        customer: {
          include: {
            loyaltyPoints: true
          }
        },
        service: {
          include: {
            category: true
          }
        },
        staff: true
      },
      orderBy: {
        date: 'asc'
      }
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Error fetching POS queue:", error);
    return NextResponse.json({ error: "Failed to fetch queue" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bookingId, staffId, status } = body;

    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        staffId: staffId,
        status: status?.toUpperCase() || "CONFIRMED"
      }
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
