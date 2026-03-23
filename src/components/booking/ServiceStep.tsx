"use client";

import { CheckCircle2 } from "lucide-react";

interface Service {
  id: string;
  name: string;
  price: number | string;
  description: string | null;
}

interface ServiceStepProps {
  categoryName: string;
  services: Service[];
  selectedServiceId: string | null;
  onSelect: (serviceId: string) => void;
  onNext: () => void;
}

export default function ServiceStep({ categoryName, services, selectedServiceId, onSelect, onNext }: ServiceStepProps) {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl md:text-5xl font-serif text-gold-400">Pilih Layanan</h2>
        <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold">Langkah 2 dari 4 — {categoryName}</p>
      </div>

      <div className="grid gap-4 max-w-2xl mx-auto">
        {services.map((service) => (
          <button
            key={service.id}
            onClick={() => onSelect(service.id)}
            className={`flex items-start justify-between p-6 border transition-all text-left group ${
              selectedServiceId === service.id 
                ? 'bg-gold-500/10 border-gold-500 shadow-[0_0_20px_rgba(212,175,55,0.1)]' 
                : 'bg-white dark:bg-zinc-900 border-zinc-100 dark:border-white/5 hover:border-white/20'
            }`}
          >
            <div className="flex-1 pr-4">
              <h4 className={`text-xl font-serif tracking-wide mb-1 ${selectedServiceId === service.id ? 'text-gold-400' : ''}`}>
                {service.name}
              </h4>
              <p className="text-zinc-500 text-xs italic">{service.description}</p>
            </div>
            <div className="flex flex-col items-end gap-2 text-right shrink-0">
              <span className="text-gold-500 font-bold font-serif text-lg">
                {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(service.price))}
              </span>
              {selectedServiceId === service.id && (
                <CheckCircle2 size={24} className="text-gold-500" />
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="flex justify-center mt-12">
        <button
          disabled={!selectedServiceId}
          onClick={onNext}
          className={`px-12 py-4 font-black uppercase tracking-[0.2em] transition-all ${
            selectedServiceId 
              ? 'bg-gold-600 text-black hover:bg-gold-500 hover:scale-105 cursor-pointer shadow-xl' 
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50'
          }`}
        >
          Lanjut ke Jadwal
        </button>
      </div>
    </div>
  );
}
