import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findOrCreateCustomer } from "@/lib/customers";
import { auth } from "@/auth";

export async function POST(request: Request) {
  try {
    const session = await auth();
    const user = session?.user as any;
    
    if (!user?.id || !['SUPER_ADMIN', 'ADMIN', 'KASIR'].includes(user.role)) {
      return NextResponse.json({ error: "Unauthorized. Kasir/Admin only." }, { status: 403 });
    }

    const body = await request.json();
    const { 
      bookingId, 
      paymentMethod, 
      items, 
      loyaltyPointsUsed = 0,
      discountAmount = 0,
      receivedAmount = 0,
      changeAmount = 0,
      cashAmount = 0,
      qrisAmount = 0,
      transferAmount = 0
    } = body;

    // 1. Pre-validation: Stock Check
    for (const item of items) {
      if (item.productId) {
        const product = await prisma.product.findUnique({
          where: { id: item.productId }
        });
        if (!product) {
          return NextResponse.json({ error: `Produk ${item.name || 'Unknown'} tidak ditemukan` }, { status: 404 });
        }
        if (product.stock < item.quantity) {
          return NextResponse.json({ 
            error: `Stok tidak mencukupi untuk ${product.name}. Tersedia: ${product.stock}, Diminta: ${item.quantity}` 
          }, { status: 400 });
        }
      }
    }

    let actualBookingId = bookingId;
    let customerId: string | null = null;
    let servicePrice = 0;

    if (bookingId.startsWith("DIRECT_")) {
      // Direct Sale - Create a placeholder booking
      // Use a default service "Direct Sale" if not found
      let directService = await prisma.service.findFirst({ where: { name: "Direct Sale" } });
      if (!directService) {
        // Find any existing category to link
        const category = await prisma.category.findFirst();
        directService = await prisma.service.create({
          data: {
            name: "Direct Sale",
            price: 0,
            duration: 0,
            categoryId: category?.id || "default"
          }
        });
      }

      // Create a "Walk-in" customer or use generic if needed
      // For now, let's assume a generic one if no info provided
      const customer = await findOrCreateCustomer("Direct Customer", "0000000000");
      customerId = customer.id;

      const newBooking = await prisma.booking.create({
        data: {
          customerId: customer.id,
          serviceId: directService.id,
          date: new Date(),
          startTime: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
          endTime: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
          totalAmount: 0,
          status: "CONFIRMED"
        }
      });
      actualBookingId = newBooking.id;
    }

    const booking = await prisma.booking.findUnique({
      where: { id: actualBookingId },
      include: { customer: true }
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    customerId = booking.customerId;
    servicePrice = Number(booking.totalAmount);

    const settings = await prisma.setting.findMany();
    const settingsObj = settings.reduce((acc: any, curr) => {
      acc[(curr as any).key] = (curr as any).value;
      return acc;
    }, {});
    
    const earnRate = Number(settingsObj.loyalty_earn_rate || "5") / 100;
    const pointValue = Number(settingsObj.loyalty_point_value || "1");
    const taxRate = Number(settingsObj.tax_rate || "0") / 100;
    const serviceRate = Number(settingsObj.service_charge_rate || "0") / 100;

    const itemsTotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
    const subtotal = servicePrice + itemsTotal;
    
    const taxAmount = Math.round(subtotal * taxRate);
    const serviceCharge = Math.round(subtotal * serviceRate);
    const grandTotal = subtotal + taxAmount + serviceCharge;

    const pointDeduction = Number(loyaltyPointsUsed) * pointValue;
    const totalDeductions = pointDeduction + Number(discountAmount);
    const finalAmount = Math.max(0, grandTotal - totalDeductions);
    const pointsEarned = Math.floor(subtotal * earnRate);

    const result = await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: actualBookingId },
        data: { 
          status: "COMPLETED", 
          totalAmount: grandTotal, 
          taxAmount, 
          serviceCharge,
          discountAmount: Number(discountAmount)
        }
      });

      if (loyaltyPointsUsed > 0) {
        await tx.loyaltyPoint.update({
          where: { userId: customerId! },
          data: { points: { decrement: Number(loyaltyPointsUsed) } }
        });
      }
      
      if (pointsEarned > 0) {
        await tx.loyaltyPoint.upsert({
          where: { userId: customerId! },
          update: { points: { increment: pointsEarned } },
          create: { userId: customerId!, points: pointsEarned }
        });
      }

      const transaction = await tx.transaction.create({
        data: {
          bookingId: actualBookingId,
          paymentMethod: paymentMethod || "CASH",
          amount: finalAmount,
          taxAmount,
          serviceCharge,
          discountAmount: Number(discountAmount),
          receivedAmount: Number(receivedAmount),
          changeAmount: Number(changeAmount),
          cashAmount: Number(cashAmount),
          qrisAmount: Number(qrisAmount),
          transferAmount: Number(transferAmount),
          type: "INCOME",
          status: "SUCCESS",
          items: {
            create: items.map((item: any) => ({
              productId: item.productId || null,
              serviceId: item.serviceId || null,
              quantity: item.quantity,
              priceAtSale: item.price
            }))
          }
        },
        include: {
          items: {
            include: {
              product: true,
              service: true
            }
          },
          booking: {
            include: {
              customer: true,
              service: true
            }
          }
        }
      });

      // Update product stock only
      for (const item of items) {
        if (item.productId) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } }
          });
        }
      }

      return {
        ...transaction,
        loyaltyPointsEarned: pointsEarned,
        loyaltyPointsUsed
      };
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error processing checkout:", error);
    return NextResponse.json({ error: error.message || "Failed to process checkout" }, { status: 500 });
  }
}
