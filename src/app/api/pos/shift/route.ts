import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    const user = session?.user as any;
    if (!user?.id || !['SUPER_ADMIN', 'ADMIN', 'KASIR'].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const activeShift = await prisma.shift.findFirst({
      where: {
        userId: user.id,
        status: "OPEN",
      },
    });

    return NextResponse.json(activeShift);
  } catch (error) {
    console.error("Shift GET error:", error);
    return NextResponse.json({ error: "Failed to fetch shift" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    const user = session?.user as any;
    if (!user?.id || !['SUPER_ADMIN', 'ADMIN', 'KASIR'].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { openingBalance } = await request.json();

    // Check if there's already an open shift for this user
    const existingShift = await prisma.shift.findFirst({
      where: {
        userId: user.id,
        status: "OPEN",
      },
    });

    if (existingShift) {
      return NextResponse.json({ error: "Shift already open" }, { status: 400 });
    }

    const newShift = await prisma.shift.create({
      data: {
        userId: user.id,
        openingBalance: Number(openingBalance),
        status: "OPEN",
      },
    });

    return NextResponse.json(newShift);
  } catch (error) {
    console.error("Error opening shift:", error);
    return NextResponse.json({ error: "Failed to open shift" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    const user = session?.user as any;
    if (!user?.id || !['SUPER_ADMIN', 'ADMIN', 'KASIR'].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { closingBalance, denominations } = await request.json();

    const activeShift = await prisma.shift.findFirst({
      where: {
        userId: user.id,
        status: "OPEN",
      },
    });

    if (!activeShift) {
      return NextResponse.json({ error: "No active shift found" }, { status: 404 });
    }

    const updatedShift = await prisma.shift.update({
      where: { id: activeShift.id },
      data: {
        closedAt: new Date(),
        closingBalance: Number(closingBalance),
        denominations: denominations || {},
        status: "CLOSED",
      },
    });

    return NextResponse.json(updatedShift);
  } catch (error) {
    console.error("Error closing shift:", error);
    return NextResponse.json({ error: "Failed to close shift" }, { status: 500 });
  }
}
