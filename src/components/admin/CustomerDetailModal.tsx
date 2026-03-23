"use client";

import { useState } from "react";
import { X, Calendar, ShoppingBag, CreditCard, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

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

export default function CustomerDetailModal({ customer, onClose }: { customer: Customer, onClose: () => void }) {
  const totalSpending = customer.bookings.reduce((sum, b) => sum + Number(b.totalAmount), 0);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 dark:border-white/5 flex justify-between items-start bg-gradient-to-br from-gold-500/5 to-transparent">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-gold-500 text-black text-[10px] font-black uppercase tracking-widest rounded-full">Member PapanMe</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Sejak {customer.bookings.length > 0 ? format(new Date(customer.bookings[customer.bookings.length - 1].date), 'MMM yyyy', { locale: id }) : '-'}</span>
            </div>
            <h2 className="text-3xl font-serif font-bold text-zinc-900 dark:text-white uppercase tracking-tight">{customer.name || "Pelanggan"}</h2>
            <p className="text-sm text-zinc-500 font-medium">{customer.email}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-full text-zinc-400 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-zinc-50 dark:bg-black/50 p-4 rounded-2xl border border-zinc-100 dark:border-white/5">
              <p className="text-[8px] font-black uppercase tracking-widest text-gold-500 mb-1">Total Belanja</p>
              <p className="text-lg font-mono font-bold">Rp {totalSpending.toLocaleString("id-ID")}</p>
            </div>
            <div className="bg-zinc-50 dark:bg-black/50 p-4 rounded-2xl border border-zinc-100 dark:border-white/5">
              <p className="text-[8px] font-black uppercase tracking-widest text-emerald-500 mb-1">Kunjungan</p>
              <p className="text-lg font-mono font-bold">{customer.bookings.length}x</p>
            </div>
            <div className="bg-zinc-50 dark:bg-black/50 p-4 rounded-2xl border border-zinc-100 dark:border-white/5">
              <p className="text-[8px] font-black uppercase tracking-widest text-purple-500 mb-1">Poin Aktif</p>
              <p className="text-lg font-mono font-bold">{customer.loyaltyPoints?.points.toLocaleString("id-ID") || 0}</p>
            </div>
          </div>

          {/* History List */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-2">
              <ShoppingBag size={14} /> Riwayat Kunjungan
            </h3>
            
            <div className="space-y-2">
              {customer.bookings.length === 0 ? (
                <p className="text-center py-8 text-zinc-500 text-xs italic">Belum ada transaksi selesai.</p>
              ) : (
                customer.bookings.map((booking) => (
                  <div 
                    key={booking.id}
                    className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-black/30 rounded-2xl border border-zinc-100 dark:border-white/5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 flex items-center justify-center text-gold-500">
                        <Calendar size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider">{booking.service.name}</p>
                        <p className="text-[10px] text-zinc-500 font-medium">
                          {format(new Date(booking.date), 'EEEE, dd MMM yyyy', { locale: id })} • {booking.startTime}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-mono font-bold text-zinc-900 dark:text-white">Rp {Number(booking.totalAmount).toLocaleString("id-ID")}</p>
                      <div className="flex items-center gap-1 justify-end text-[8px] font-black uppercase text-green-500">
                        <CreditCard size={10} />
                        Lunas
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-zinc-50 dark:bg-black/50 border-t border-zinc-100 dark:border-white/5 text-center">
          <button 
            onClick={onClose}
            className="px-8 py-3 bg-zinc-900 dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest rounded-xl hover:scale-105 transition-transform"
          >
            Tutup Detail
          </button>
        </div>
      </div>
    </div>
  );
}
