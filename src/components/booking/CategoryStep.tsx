"use client";

import { motion } from "framer-motion";
import { Scissors, Flower2 } from "lucide-react";

interface CategoryStepProps {
  onSelect: (category: 'barber-cat' | 'reflex-cat') => void;
}

export default function CategoryStep({ onSelect }: CategoryStepProps) {
  return (
    <div className="space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-3xl md:text-5xl font-serif text-gold-400">Pilih Kategori</h2>
        <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold">Langkah 1 dari 4</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Barber Card */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect('barber-cat')}
          className="relative group overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 p-12 text-center transition-all hover:border-gold-500/50"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-gold-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-center text-gold-500 mb-6 group-hover:scale-110 transition-transform">
            <Scissors size={64} strokeWidth={1} />
          </div>
          <h3 className="text-2xl font-serif mb-2 tracking-widest uppercase">Barbershop</h3>
          <p className="text-zinc-500 text-sm italic">lt. 1 — Premium Grooming</p>
        </motion.button>

        {/* Reflexology Card */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect('reflex-cat')}
          className="relative group overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 p-12 text-center transition-all hover:border-gold-500/50"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-gold-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-center text-gold-500 mb-6 group-hover:scale-110 transition-transform">
            <Flower2 size={64} strokeWidth={1} />
          </div>
          <h3 className="text-2xl font-serif mb-2 tracking-widest uppercase">Reflexology</h3>
          <p className="text-zinc-500 text-sm italic">lt. 2 — Serene Relaxation</p>
        </motion.button>
      </div>
    </div>
  );
}
