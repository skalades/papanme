import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, parseISO } from "date-fns";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDateStr = searchParams.get("startDate");
    const endDateStr = searchParams.get("endDate");
    
    let start = startDateStr ? startOfDay(parseISO(startDateStr)) : startOfMonth(new Date());
    let end = endDateStr ? endOfDay(parseISO(endDateStr)) : endOfDay(new Date());

    // 1. Fetch all transactions in range (excluding relations that cause issues)
    const transactions = await prisma.transaction.findMany({
      where: {
        createdAt: {
          gte: start,
          lte: end,
        },
      },
      include: {
        // We include booking if possible, but we'll fetch items separately
        booking: {
          include: {
            service: {
              include: {
                category: true
              }
            }
          }
        }
      },
    });

    // 2. Fetch all transaction items for these transactions separately
    const txIds = transactions.map(t => t.id);
    const anyPrisma = prisma as any;
    const allItems = await anyPrisma.transactionItem.findMany({
      where: {
        transactionId: { in: txIds }
      }
    });

    // 3. Map items back to transactions for easy aggregation
    const transactionsWithItems = transactions.map(tx => ({
      ...tx,
      items: allItems.filter((item: any) => item.transactionId === tx.id)
    }));

    // 2. Aggregate Data
    let totalRevenue = 0;
    let totalTax = 0;
    let totalServiceCharge = 0;
    const paymentBreakdown: Record<string, number> = { CASH: 0, QRIS: 0, TRANSFER: 0 };
    let productRevenue = 0;
    const categoryBreakdown: Record<string, number> = {};

    transactionsWithItems.forEach((tx: any) => {
      const amount = Number(tx.amount || 0);
      totalRevenue += amount;
      totalTax += Number(tx.taxAmount || 0);
      totalServiceCharge += Number(tx.serviceCharge || 0);
      
      // Payment Breakdown
      if (tx.paymentMethod) {
        paymentBreakdown[tx.paymentMethod] = (paymentBreakdown[tx.paymentMethod] || 0) + amount;
      }

      // Product Revenue
      if (tx.items) {
        tx.items.forEach((item: any) => {
          productRevenue += Number(item.priceAtSale || 0) * (item.quantity || 0);
        });
      }

      // Category Breakdown (Service)
      if (tx.booking?.service?.category?.name) {
        const catName = tx.booking.service.category.name;
        const itemsTotal = (tx.items || []).reduce((sum: number, item: any) => sum + (Number(item.priceAtSale || 0) * (item.quantity || 0)), 0);
        const serviceAmount = Number(tx.booking.totalAmount || 0) - itemsTotal;
        categoryBreakdown[catName] = (categoryBreakdown[catName] || 0) + serviceAmount;
      }
    });

    const serviceRevenue = totalRevenue - productRevenue - totalTax - totalServiceCharge;

    // 3. Fetch Shift Data
    const shifts = await prisma.shift.findMany({
      where: {
        openedAt: {
          gte: start,
          lte: end,
        },
      },
      include: {
        user: {
          select: { name: true }
        }
      },
      orderBy: { openedAt: 'desc' }
    });

    // 4. Daily Trend
    const dailyTrend: Record<string, number> = {};
    transactions.forEach((tx: any) => {
      const dateKey = tx.createdAt.toISOString().split('T')[0];
      dailyTrend[dateKey] = (dailyTrend[dateKey] || 0) + Number(tx.amount || 0);
    });

    const trendData = Object.entries(dailyTrend)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
      summary: {
        totalRevenue,
        totalTax,
        totalServiceCharge,
        transactionCount: transactions.length,
        averageTransaction: transactions.length > 0 ? totalRevenue / transactions.length : 0,
        productRevenue,
        serviceRevenue,
      },
      paymentBreakdown,
      categoryBreakdown,
      trendData,
      shifts: (shifts as any[]).map(s => ({
        id: s.id,
        user: s.user?.name || "Unknown",
        openedAt: s.openedAt,
        closedAt: s.closedAt,
        openingBalance: Number(s.openingBalance || 0),
        closingBalance: s.closingBalance ? Number(s.closingBalance) : null,
        denominations: s.denominations,
        status: s.status,
      }))
    });
  } catch (error: any) {
    console.error("Error generating reports:", error);
    return NextResponse.json({ error: error.message || "Gagal memuat laporan" }, { status: 500 });
  }
}
