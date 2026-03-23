"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import POSLayout from "@/components/pos/POSLayout";
import { Loader2 } from "lucide-react";

export default function POSPage() {
  const router = useRouter();
  const [openingBalance, setOpeningBalance] = useState("0");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    checkActiveShift();
  }, []);

  const checkActiveShift = async () => {
    try {
      const res = await fetch("/api/pos/shift");
      if (res.ok) {
        const data = await res.ok ? await res.json() : null;
        if (data && data.status === "OPEN") {
          router.push("/pos/queue");
        }
      }
    } catch (err) {
      console.error("Failed to check shift:", err);
    } finally {
      setLoading(false);
    }
  };

  const startShift = async () => {
    try {
      setSubmitting(true);
      const res = await fetch("/api/pos/shift", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ openingBalance }),
      });

      if (res.ok) {
        router.push("/pos/queue");
      } else {
        const data = await res.json();
        alert(data.error || "Gagal membuka shift");
      }
    } catch (err) {
      console.error("Failed to start shift:", err);
      alert("Terjadi kesalahan koneksi");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <POSLayout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
        </div>
      </POSLayout>
    );
  }

  return (
    <POSLayout>
      <div className="max-w-4xl mx-auto space-y-12 py-12 px-4">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-6xl font-serif text-gold-400">Selamat Bekerja!</h2>
          <p className="text-zinc-500 uppercase tracking-[0.4em] text-xs font-black">PAPA & ME Management</p>
        </div>

        {/* Buka Kas Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 p-8 md:p-12 text-center space-y-8 shadow-2xl relative overflow-hidden group rounded-2xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gold-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500" />
          
          <div className="inline-flex items-center justify-center w-24 h-24 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-4">
            <div className="w-16 h-16 bg-gold-500/10 rounded-full flex items-center justify-center">
              <span className="text-4xl">💰</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-serif text-zinc-900 dark:text-white uppercase tracking-tighter">Buka Kasir Hari Ini</h3>
            <p className="text-zinc-500 text-sm max-w-sm mx-auto">Input saldo awal laci kasir untuk mulai menerima transaksi hari ini.</p>
          </div>

          <div className="max-w-xs mx-auto space-y-4">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">Rp</span>
              <input 
                type="number" 
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 p-5 pl-12 focus:border-gold-500 outline-none transition-all text-xl font-mono text-zinc-900 dark:text-white rounded-xl"
              />
            </div>
            <button 
              onClick={startShift}
              disabled={submitting}
              className="w-full py-5 bg-gold-600 text-black font-black uppercase tracking-[0.2em] hover:bg-gold-500 transition-all shadow-[0_10px_30px_rgba(212,175,55,0.2)] rounded-xl disabled:opacity-50"
            >
              {submitting ? "MEMPROSES..." : "MULAI SHIFT (BUKA KAS)"}
            </button>
          </div>
          
          <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-black pt-4">
            Shift Anda akan tercatat secara otomatis.
          </p>
        </div>
      </div>
    </POSLayout>
  );
}
