import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan" }, { status: 404 });
    }

    const bookings = await prisma.booking.findMany({
      where: { customerId: user.id },
      include: {
        service: true,
        staff: true
      },
      orderBy: {
        date: 'desc'
      }
    });

    const formattedBookings = bookings.map(b => ({
      id: b.id,
      date: b.date,
      time: b.startTime,
      service: b.service.name,
      staff: b.staff?.name || "Pending",
      status: b.status,
      amount: Number(b.totalAmount)
    }));

    return NextResponse.json(formattedBookings);
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    return NextResponse.json({ error: "Gagal mengambil riwayat pesanan" }, { status: 500 });
  }
}
