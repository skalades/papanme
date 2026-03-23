import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import CustomerListClient from "@/components/admin/CustomerListClient";

export default async function AdminCustomersPage() {
  const session = await auth();
  if (!session) redirect("/login");

  // Fetch all customers with their relations
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: {
      loyaltyPoints: true,
      bookings: {
        where: { status: "COMPLETED" },
        include: {
          service: true
        },
        orderBy: { date: 'desc' }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300 px-4 md:px-0">
      <div className="pt-2">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gold-500 uppercase tracking-tight">Database Pelanggan</h2>
        <p className="text-[10px] md:text-xs text-zinc-500 mt-1 uppercase tracking-widest font-bold">Loyalitas & Statistik Transaksi</p>
      </div>

      <CustomerListClient customers={customers as any} />

      {customers.length === 0 && (
        <div className="text-center py-20 bg-white dark:bg-zinc-900/50 rounded-3xl border border-dashed border-zinc-200 dark:border-white/10">
          <p className="text-zinc-500 uppercase tracking-widest font-bold text-xs">Belum ada data pelanggan</p>
        </div>
      )}
    </div>
  );
}
