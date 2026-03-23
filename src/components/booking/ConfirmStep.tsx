"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { User, Phone, MessageSquare, CheckCircle } from "lucide-react";

interface ConfirmStepProps {
  data: {
    category: 'barber-cat' | 'reflex-cat' | null;
    serviceId: string | null;
    date: Date | null;
    time: string | null;
    serviceName?: string;
    price?: number;
  };
  onSubmit: (details: { name: string; phone: string; notes: string }) => void;
  isSubmitting: boolean;
}

// Map service IDs back to names (simulated lookup)
const serviceNames: Record<string, string> = {
  "b1": "Gentelman Cut", "b2": "Premium Cut", "b3": "Paket Sultan", "b4": "Kids Cut", "b5": "Highlight",
  "r1": "Reflexology 60'", "r2": "Reflexology 90'", "r3": "Thai Massage", "r4": "Traditional Massage 60'", "r5": "Kombinasi"
};

export default function ConfirmStep({ data, onSubmit, isSubmitting }: ConfirmStepProps) {
  const [details, setDetails] = useState({ name: "", phone: "", notes: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(details);
  };

  return (
    <div className="space-y-12 max-w-2xl mx-auto">
      <div className="text-center space-y-4">
        <h2 className="text-3xl md:text-5xl font-serif text-gold-400">Konfirmasi Pesanan</h2>
        <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold">Langkah Terakhir</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Summary Card */}
        <div className="bg-white dark:bg-zinc-900/50 border border-zinc-100 dark:border-white/5 p-8 space-y-6">
          <h3 className="text-gold-500 text-xs font-bold uppercase tracking-widest border-b border-zinc-100 dark:border-white/5 pb-4">Ringkasan Pesanan</h3>
          <div className="space-y-4">
            <div>
              <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Layanan</p>
              <p className="text-xl font-serif">{data.serviceName || 'N/A'}</p>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs italic">{data.category === 'barber-cat' ? 'Barbershop Lt. 1' : 'Reflexology Lt. 2'}</p>
            </div>
            <div>
              <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Jadwal</p>
              <p className="text-lg font-serif">
                {data.date ? format(data.date, 'EEEE, dd MMM yyyy') : 'N/A'}
              </p>
              <p className="text-gold-500 font-bold tracking-widest">Jam {data.time || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest flex items-center gap-2">
              <User size={14} className="text-gold-500" /> Nama Lengkap
            </label>
            <input
              required
              type="text"
              value={details.name}
              onChange={(e) => setDetails({ ...details, name: e.target.value })}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 p-4 focus:border-gold-500 outline-none transition-colors"
              placeholder="Contoh: Budi Santoso"
            />
          </div>
          <div className="space-y-2">
            <label className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest flex items-center gap-2">
              <Phone size={14} className="text-gold-500" /> Nomor WhatsApp
            </label>
            <input
              required
              type="tel"
              value={details.phone}
              onChange={(e) => setDetails({ ...details, phone: e.target.value })}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 p-4 focus:border-gold-500 outline-none transition-colors"
              placeholder="08xxxxxxxxxx"
            />
          </div>
          <div className="space-y-2">
            <label className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest flex items-center gap-2">
              <MessageSquare size={14} className="text-gold-500" /> Catatan (Opsional)
            </label>
            <textarea
              value={details.notes}
              onChange={(e) => setDetails({ ...details, notes: e.target.value })}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 p-4 focus:border-gold-500 outline-none transition-colors h-24 resize-none"
              placeholder="Misal: Barber favorit saya mas..."
            ></textarea>
          </div>

          <button
            disabled={isSubmitting}
            type="submit"
            className={`w-full py-5 font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${
              isSubmitting 
                ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                : 'bg-gold-600 text-black hover:bg-gold-500 shadow-[0_10px_30px_rgba(212,175,55,0.2)]'
            }`}
          >
            {isSubmitting ? (
              <span className="animate-pulse">Memproses...</span>
            ) : (
              <>
                <CheckCircle size={20} /> PESAN SEKARANG
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
