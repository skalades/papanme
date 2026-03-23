"use client";

import { motion } from "framer-motion";
import { format } from "date-fns";
import { Check, Download, Share2, MapPin, Calendar, Clock, Scissors, Flower2 } from "lucide-react";
import Link from "next/link";

interface SuccessStepProps {
  data: {
    category: 'barber-cat' | 'reflex-cat' | null;
    serviceId: string | null;
    date: Date | null;
    time: string | null;
    name: string;
    phone: string;
    serviceName?: string;
    price?: number;
  };
}

const serviceNames: Record<string, string> = {
  "b1": "Gentelman Cut", "b2": "Premium Cut", "b3": "Paket Sultan", "b4": "Kids Cut", "b5": "Highlight",
  "r1": "Reflexology 60'", "r2": "Reflexology 90'", "r3": "Thai Massage", "r4": "Traditional Massage 60'", "r5": "Kombinasi"
};

export default function SuccessStep({ data }: SuccessStepProps) {
  const bookingId = "PM-" + Math.random().toString(36).substring(2, 8).toUpperCase();

  return (
    <div className="max-w-md mx-auto space-y-8 animate-in fade-in zoom-in duration-500">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-gold-500 rounded-full mb-4 shadow-[0_0_40px_rgba(212,175,55,0.4)]">
          <Check size={40} className="text-black stroke-[3]" />
        </div>
        <h2 className="text-3xl font-serif text-gold-400">Pemesanan Berhasil!</h2>
        <p className="text-zinc-500 text-sm">Tunjukkan tiket ini kepada kasir saat kedatangan.</p>
      </div>

      {/* Digital Ticket */}
      <div className="relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 overflow-hidden shadow-2xl">
        {/* Decorative Ticket Cuts */}
        <div className="absolute top-1/2 -left-4 w-8 h-8 bg-zinc-50 dark:bg-black rounded-full border border-zinc-200 dark:border-white/10 -translate-y-1/2" />
        <div className="absolute top-1/2 -right-4 w-8 h-8 bg-zinc-50 dark:bg-black rounded-full border border-zinc-200 dark:border-white/10 -translate-y-1/2" />
        
        {/* Ticket Header */}
        <div className="p-8 border-b border-dashed border-white/20 text-center space-y-2">
          <p className="text-gold-500 text-[10px] font-black uppercase tracking-[0.3em]">Official Booking Ticket</p>
          <p className="text-3xl font-serif tracking-tighter text-zinc-900 dark:text-white">PAPA & ME</p>
          <div className="bg-zinc-100 dark:bg-zinc-800 py-1 px-4 inline-block rounded-full">
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">ID: {bookingId}</p>
          </div>
        </div>

        {/* Ticket Body */}
        <div className="p-8 space-y-6">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest leading-none">Layanan</p>
              <p className="text-lg font-serif text-gold-400">{data.serviceName || 'N/A'}</p>
              <div className="flex items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400 italic">
                {data.category === 'barber-cat' ? <Scissors size={10} /> : <Flower2 size={10} />}
                {data.category === 'barber-cat' ? 'Barbershop Lt. 1' : 'Reflexology Lt. 2'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest leading-none">Tanggal</p>
              <div className="flex items-center gap-2 text-zinc-900 dark:text-white">
                <Calendar size={14} className="text-gold-500" />
                <p className="text-sm font-bold">{data.date ? format(data.date, 'dd MMM yyyy') : 'N/A'}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest leading-none">Jam</p>
              <div className="flex items-center gap-2 text-zinc-900 dark:text-white">
                <Clock size={14} className="text-gold-500" />
                <p className="text-sm font-bold">{data.time || 'N/A'}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-white/5 space-y-1">
            <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest leading-none">Atas Nama</p>
            <p className="text-lg font-serif text-zinc-900 dark:text-white">{data.name}</p>
            <p className="text-zinc-500 text-xs">{data.phone}</p>
          </div>
        </div>

        {/* Ticket Footer */}
        <div className="p-6 bg-zinc-100 dark:bg-zinc-800/50 flex items-center gap-3 justify-center">
          <MapPin size={14} className="text-gold-500" />
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-widest font-medium">Jl. Premium No. 8, Jakarta</p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <button className="w-full py-4 border border-zinc-200 dark:border-white/10 hover:border-gold-500/50 text-zinc-900 dark:text-white font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all group">
          <Download size={16} className="group-hover:translate-y-1 transition-transform" /> Simpan Tiket
        </button>
        <Link href="/" className="w-full py-4 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 text-zinc-500 hover:text-zinc-900 dark:text-white font-bold uppercase tracking-widest text-xs text-center transition-all">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
