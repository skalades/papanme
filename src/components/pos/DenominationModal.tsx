"use client";

import { useState } from "react";
import { X, Calculator } from "lucide-react";
import { motion } from "framer-motion";

interface DenominationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (total: number, denominations: any) => void;
  loading?: boolean;
}

const DENOMINATIONS = [
  { value: 100000, label: "100.000" },
  { value: 50000, label: "50.000" },
  { value: 20000, label: "20.000" },
  { value: 10000, label: "10.000" },
  { value: 5000, label: "5.000" },
  { value: 2000, label: "2.000" },
  { value: 1000, label: "1.000" },
  { value: 500, label: "500 (Koin)" },
  { value: 200, label: "200 (Koin)" },
  { value: 100, label: "100 (Koin)" },
];

export default function DenominationModal({ isOpen, onClose, onConfirm, loading }: DenominationModalProps) {
  const [counts, setCounts] = useState<Record<number, number>>({});

  const calculateTotal = () => {
    return Object.entries(counts).reduce((sum, [val, count]) => sum + (Number(val) * count), 0);
  };

  const handleUpdate = (value: number, count: string) => {
    const n = parseInt(count) || 0;
    setCounts(prev => ({ ...prev, [value]: Math.max(0, n) }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-zinc-100 dark:border-white/5 flex justify-between items-center bg-zinc-50 dark:bg-zinc-800/50">
          <div className="space-y-1">
            <h3 className="text-xl font-serif">Tutup Kasir (Denominasi)</h3>
            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Hitung fisik uang di laci</p>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-500 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid gap-3">
            {DENOMINATIONS.map((den) => (
              <div key={den.value} className="flex items-center gap-4 bg-zinc-50 dark:bg-black/40 p-3 rounded-2xl border border-zinc-100 dark:border-white/5">
                <div className="flex-1">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Rp</p>
                  <p className="text-lg font-mono font-bold">{den.label}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 text-xs">x</span>
                  <input 
                    type="number"
                    min="0"
                    placeholder="0"
                    value={counts[den.value] || ""}
                    onChange={(e) => handleUpdate(den.value, e.target.value)}
                    className="w-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 px-3 py-2 rounded-xl text-center font-mono font-bold focus:border-gold-500 outline-none"
                  />
                </div>
                <div className="w-28 text-right">
                  <p className="text-[10px] text-zinc-500 uppercase font-black mb-0.5">Subtotal</p>
                  <p className="text-sm font-mono font-bold text-gold-500">
                    {((counts[den.value] || 0) * den.value).toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 border-t border-zinc-100 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900/80">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest leading-none mb-1">Total Uang Fisik</p>
              <p className="text-2xl font-mono font-bold text-gold-500">
                Rp {calculateTotal().toLocaleString("id-ID")}
              </p>
            </div>
            <div className="bg-gold-500/10 p-3 rounded-xl">
              <Calculator className="text-gold-500" size={24} />
            </div>
          </div>

          <button 
            disabled={loading}
            onClick={() => onConfirm(calculateTotal(), counts)}
            className="w-full py-4 bg-red-600 hover:bg-red-500 disabled:bg-zinc-500 text-white font-black uppercase tracking-[0.2em] text-sm rounded-2xl shadow-xl transition-all"
          >
            {loading ? "MEMPROSES..." : "KONFIRMASI & TUTUP KASIR"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
