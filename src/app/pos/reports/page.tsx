"use client";

import { useState, useEffect } from "react";
import POSLayout from "@/components/pos/POSLayout";
import { TrendingUp, Wallet, ShoppingBag, Clock, Loader2, ArrowUpRight } from "lucide-react";

export default function POSReportsPage() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/reports")
      .then(res => res.json())
      .then(data => {
        setReport(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <POSLayout>
      <div className="h-60 flex items-center justify-center">
        <Loader2 className="animate-spin text-gold-500" />
      </div>
    </POSLayout>
  );

  return (
    <POSLayout>
      <div className="space-y-12 animate-in fade-in duration-500">
        <div>
          <h2 className="text-4xl font-serif text-gold-500 uppercase tracking-tighter">Laporan Kasir</h2>
          <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em] mt-1">Performa Transaksi Hari Ini</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-100 dark:border-white/5 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
              <TrendingUp size={80} />
            </div>
            <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-[0.2em] mb-2">Total Pendapatan</p>
            <h3 className="text-4xl font-mono font-bold text-gold-500">Rp {report?.totalRevenue?.toLocaleString()}</h3>
            <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-green-500">
              <ArrowUpRight size={14} /> <span>Live Update</span>
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-100 dark:border-white/5 shadow-2xl group">
             <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-[0.2em] mb-2">Pajak & Layanan</p>
             <h3 className="text-3xl font-mono font-bold text-zinc-900 dark:text-white">Rp {(report?.totalTax + report?.totalServiceCharge)?.toLocaleString()}</h3>
             <p className="text-[8px] text-zinc-400 font-bold uppercase mt-2">Termasuk Tax (10%) & Service (5%)</p>
          </div>

          <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-100 dark:border-white/5 shadow-2xl group">
             <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-[0.2em] mb-2">Total Transaksi</p>
             <h3 className="text-3xl font-mono font-bold text-zinc-900 dark:text-white">{report?.transactionCount || 0}</h3>
             <p className="text-[8px] text-zinc-400 font-bold uppercase mt-2">Selesai Hari Ini</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-zinc-50 dark:bg-zinc-900/50 p-8 rounded-[3rem] border border-zinc-200 dark:border-white/10">
            <h4 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 mb-6">Metode Pembayaran</h4>
            <div className="space-y-4">
              {Object.entries(report?.paymentBreakdown || {}).map(([method, amount]: any) => (
                <div key={method} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-zinc-100 dark:bg-black rounded-lg flex items-center justify-center">
                      <Wallet size={16} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest">{method}</span>
                  </div>
                  <span className="font-mono font-bold">Rp {amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-900/50 p-8 rounded-[3rem] border border-zinc-200 dark:border-white/10">
             <h4 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 mb-6">Kategori Layanan</h4>
             <div className="space-y-4">
              {Object.entries(report?.categoryBreakdown || {}).map(([cat, amount]: any) => (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span>{cat}</span>
                    <span className="font-mono">Rp {amount.toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 w-full bg-zinc-200 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-gold-500" style={{ width: `${Math.min(100, (amount / report.totalRevenue) * 100)}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </POSLayout>
  );
}
