"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, Calendar, Loader2, Clock, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface Booking {
  id: string;
  date: string;
  time: string;
  service: string;
  staff: string;
  status: string;
  amount: number;
}

export default function BookingsHistoryPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/profile/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error("Gagal mengambil riwayat pesanan:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case 'COMPLETED': return <CheckCircle2 className="text-green-500" size={16} />;
      case 'CANCELLED': return <XCircle className="text-red-500" size={16} />;
      case 'CONFIRMED': return <AlertCircle className="text-gold-500" size={16} />;
      default: return <Clock className="text-zinc-500" size={16} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toUpperCase()) {
      case 'COMPLETED': return 'Selesai';
      case 'CANCELLED': return 'Dibatalkan';
      case 'CONFIRMED': return 'Tikonfirmasi';
      case 'PENDING': return 'Menunggu';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pb-20">
      <div className="max-w-4xl mx-auto px-6 pt-12 space-y-8">
        <Link href="/profile" className="inline-flex items-center gap-2 text-zinc-500 hover:text-gold-500 transition-colors group">
          <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest">Kembali ke Profil</span>
        </Link>

        <div className="space-y-1">
          <h1 className="text-3xl font-serif text-gold-500">Riwayat Pesanan</h1>
          <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em]">Catatan layanan Anda di Papa & Me</p>
        </div>

        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-20 bg-zinc-900/30 rounded-3xl border border-white/5 flex flex-col items-center gap-4">
              <Calendar className="w-12 h-12 text-zinc-800" />
              <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold">Belum ada riwayat pesanan</p>
            </div>
          ) : (
            bookings.map((booking) => (
              <div 
                key={booking.id}
                className="bg-zinc-900/50 border border-white/5 p-6 rounded-2xl space-y-4 hover:border-gold-500/20 transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-black border border-white/5 rounded-xl flex flex-col items-center justify-center">
                      <p className="text-[8px] text-zinc-500 font-bold uppercase leading-none">Slot</p>
                      <p className="text-sm font-mono font-bold text-gold-500">{booking.time}</p>
                    </div>
                    <div>
                      <h3 className="font-bold uppercase tracking-wider text-sm">{booking.service}</h3>
                      <p className="text-zinc-500 text-[10px] uppercase tracking-widest mt-0.5">
                        {format(new Date(booking.date), 'EEEE, dd MMM yyyy', { locale: id })}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {getStatusIcon(booking.status)}
                      <span className="text-zinc-300">{getStatusText(booking.status)}</span>
                    </div>
                    <p className="font-mono text-xs font-bold text-white">
                      Rp {booking.amount.toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-white/5 flex justify-between items-center text-[10px] text-zinc-500 uppercase font-black tracking-widest">
                  <p>Dilayani Oleh: <span className="text-gold-500">{booking.staff}</span></p>
                  <p className="text-[8px] font-mono text-zinc-700">ID: {booking.id.substring(0, 8)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
