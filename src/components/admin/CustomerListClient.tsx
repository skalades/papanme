"use client";

import { useState } from "react";
import { Users, Award, ShoppingBag, TrendingUp, Calendar, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import CustomerDetailModal from "./CustomerDetailModal";

interface Booking {
  id: string;
  date: string | Date;
  startTime: string;
  totalAmount: any;
  service: {
    name: string;
  };
  status: string;
}

interface Customer {
  id: string;
  name: string | null;
  email: string | null;
  bookings: Booking[];
  loyaltyPoints: { points: number } | null;
}

export default function CustomerListClient({ customers }: { customers: Customer[] }) {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customers.map((customer) => {
          const totalTransactions = customer.bookings.length;
          const totalSpending = customer.bookings.reduce((sum, b) => sum + Number(b.totalAmount), 0);
          const lastBooking = customer.bookings[0];

          return (
            <div 
              key={customer.id} 
              onClick={() => setSelectedCustomer(customer)}
              className="group bg-white dark:bg-zinc-900/50 rounded-3xl border border-zinc-100 dark:border-white/5 p-6 space-y-6 hover:border-gold-500/30 transition-all shadow-sm hover:shadow-xl cursor-pointer active:scale-[0.98]"
            >
              {/* Header: Profile Info */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-500 group-hover:bg-gold-500 group-hover:text-black transition-colors">
                  <Users size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-zinc-900 dark:text-white truncate uppercase tracking-wider text-sm">
                    {customer.name || "Pelanggan Baru"}
                  </h3>
                  <p className="text-[10px] text-zinc-500 truncate font-medium">{customer.email}</p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-50 dark:bg-black/40 p-4 rounded-2xl border border-zinc-100 dark:border-white/5">
                  <div className="flex items-center gap-2 mb-1">
                    <Award className="w-3 h-3 text-gold-500" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500">Poin</span>
                  </div>
                  <p className="text-lg font-mono font-bold text-zinc-900 dark:text-white">
                    {customer.loyaltyPoints?.points.toLocaleString("id-ID") || 0}
                  </p>
                </div>
                <div className="bg-zinc-50 dark:bg-black/40 p-4 rounded-2xl border border-zinc-100 dark:border-white/5">
                  <div className="flex items-center gap-2 mb-1">
                    <ShoppingBag className="w-3 h-3 text-emerald-500" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500">Transaksi</span>
                  </div>
                  <p className="text-lg font-mono font-bold text-zinc-900 dark:text-white">
                    {totalTransactions}
                  </p>
                </div>
              </div>

              {/* Details Wrapper */}
              <div className="pt-4 border-t border-zinc-100 dark:border-white/5 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3 h-3 text-gold-500" />
                    <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">Total Spending</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-zinc-900 dark:text-white">
                    Rp {totalSpending.toLocaleString("id-ID")}
                  </span>
                </div>

                {lastBooking ? (
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3 text-zinc-500" />
                      <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">Kunjungan Terakhir</span>
                    </div>
                    <span className="text-[10px] font-medium text-zinc-500">
                      {format(new Date(lastBooking.date), 'dd MMM yyyy', { locale: id })}
                    </span>
                  </div>
                ) : (
                  <p className="text-[9px] text-zinc-500 italic uppercase tracking-widest text-center py-1">Belum ada riwayat transaksi</p>
                )}
              </div>

              {/* Action/Indicator */}
              <div className="pt-2">
                <div className="w-full flex items-center justify-between px-4 py-2 bg-zinc-100 dark:bg-white/5 rounded-xl text-[9px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-gold-500 transition-colors">
                  <span>Klik Untuk Detail Lengkap</span>
                  <ChevronRight size={14} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedCustomer && (
        <CustomerDetailModal 
          customer={selectedCustomer} 
          onClose={() => setSelectedCustomer(null)} 
        />
      )}
    </>
  );
}
