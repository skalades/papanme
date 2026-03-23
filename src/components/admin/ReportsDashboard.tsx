"use client";

import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  CreditCard, 
  Package, 
  Calendar as CalendarIcon, 
  ChevronDown, 
  ArrowUpRight, 
  ArrowDownRight,
  Loader2,
  CalendarCheck
} from "lucide-react";
import { format, subDays, startOfMonth, endOfMonth } from "date-fns";
import { id } from "date-fns/locale";
import { motion } from "framer-motion";

interface ReportData {
  summary: {
    totalRevenue: number;
    transactionCount: number;
    averageTransaction: number;
    productRevenue: number;
    serviceRevenue: number;
  };
  paymentBreakdown: Record<string, number>;
  categoryBreakdown: Record<string, number>;
  trendData: Array<{ date: string; amount: number }>;
  shifts: Array<{
    id: string;
    user: string;
    openedAt: string;
    closedAt: string | null;
    openingBalance: number;
    closingBalance: number | null;
    status: string;
  }>;
}

export default function ReportsDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ReportData | null>(null);
  const [dateRange, setDateRange] = useState({
    start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/reports?startDate=${dateRange.start}&endDate=${dateRange.end}`);
      const json = await res.json();
      
      if (!res.ok) {
        throw new Error(json.error || "Gagal memuat laporan");
      }
      
      setData(json);
    } catch (err: any) {
      console.error("Failed to fetch reports:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  const setPreset = (days: number) => {
    const end = new Date();
    const start = subDays(end, days);
    setDateRange({
      start: format(start, 'yyyy-MM-dd'),
      end: format(end, 'yyyy-MM-dd')
    });
  };

  if (error) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="bg-red-500/10 text-red-500 p-4 rounded-xl border border-red-500/20 text-sm font-bold uppercase tracking-widest text-center max-w-md">
          {error}
        </div>
        <button 
          onClick={fetchReports}
          className="bg-gold-600 hover:bg-gold-500 text-black px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-serif font-bold text-gold-500 uppercase tracking-tight">Laporan Keuangan</h2>
          <p className="text-[10px] md:text-xs text-zinc-500 mt-1 uppercase tracking-widest font-bold">Analisis performa bisnis, pendapatan, dan audit shift.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {[{label: 'HARI INI', val: 0}, {label: '7 HARI', val: 7}, {label: '30 HARI', val: 30}].map(p => (
            <button 
              key={p.val}
              onClick={() => setPreset(p.val)}
              className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 rounded-full text-[10px] font-black uppercase tracking-widest hover:border-gold-500 transition-colors"
            >
              {p.label}
            </button>
          ))}
          <div className="flex items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 px-4 py-2 rounded-xl">
            <CalendarIcon size={14} className="text-gold-500" />
            <input 
              type="date" 
              value={dateRange.start} 
              onChange={e => setDateRange({...dateRange, start: e.target.value})}
              className="bg-transparent border-none outline-none text-[10px] font-bold uppercase"
            />
            <span className="text-zinc-500">-</span>
            <input 
              type="date" 
              value={dateRange.end} 
              onChange={e => setDateRange({...dateRange, end: e.target.value})}
              className="bg-transparent border-none outline-none text-[10px] font-bold uppercase"
            />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "TOTAL PENDAPATAN", value: `Rp ${data.summary.totalRevenue.toLocaleString("id-ID")}`, icon: TrendingUp, color: "text-gold-500" },
          { label: "JUMLAH TRANSAKSI", value: data.summary.transactionCount, icon: CalendarCheck, color: "text-blue-500" },
          { label: "RATA-RATA TRANSAKSI", value: `Rp ${Math.round(data.summary.averageTransaction).toLocaleString("id-ID")}`, icon: DollarSign, color: "text-green-500" },
          { label: "PENDAPATAN PRODUK", value: `Rp ${data.summary.productRevenue.toLocaleString("id-ID")}`, icon: Package, color: "text-purple-500" },
        ].map((kpi, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={kpi.label} 
            className="bg-white dark:bg-zinc-900/40 p-6 rounded-2xl border border-zinc-100 dark:border-white/5 group relative overflow-hidden"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-white/5 ${kpi.color}`}>
                <kpi.icon size={20} />
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-green-500">
                <ArrowUpRight size={12} />
                <span>ACTIVE</span>
              </div>
            </div>
            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.2em] mb-1">{kpi.label}</p>
            <h3 className="text-xl font-mono font-bold text-zinc-900 dark:text-white">{kpi.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Trend Chart (Simple Bar) */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900/40 p-8 rounded-3xl border border-zinc-100 dark:border-white/5">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-serif font-bold text-lg uppercase tracking-wider">Tren Pendapatan Harian</h3>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-gold-500 rounded-sm" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Pendapatan</span>
            </div>
          </div>
          
          <div className="h-64 flex items-end gap-2 md:gap-4 px-2">
            {data.trendData.length > 0 ? data.trendData.slice(-14).map((d) => {
              const max = Math.max(...data.trendData.map(t => t.amount)) || 1;
              const height = (d.amount / max) * 100;
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    className="w-full bg-gold-500/20 group-hover:bg-gold-500 transition-all rounded-t-lg relative"
                  >
                    {/* Tooltip */}
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black text-white text-[8px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-10 transition-opacity">
                      Rp {d.amount.toLocaleString("id-ID")}
                    </div>
                  </motion.div>
                  <p className="text-[8px] text-zinc-500 font-bold uppercase mt-3 rotate-45 origin-left">{format(parseISO(d.date), 'dd MMM')}</p>
                </div>
              );
            }) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-500 text-xs italic">Data tidak cukup untuk menampilkan tren</div>
            )}
          </div>
        </div>

        {/* Payment Breakdown & Categories */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900/40 p-8 rounded-3xl border border-zinc-100 dark:border-white/5 shadow-sm">
            <h3 className="font-serif font-bold text-lg uppercase tracking-wider mb-6">Metode Pembayaran</h3>
            <div className="space-y-4">
              {Object.entries(data.paymentBreakdown).map(([method, amount]) => (
                <div key={method} className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span>{method}</span>
                    <span className="text-gold-500">Rp {amount.toLocaleString("id-ID")}</span>
                  </div>
                  <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(amount / (data.summary.totalRevenue || 1)) * 100}%` }}
                      className={`h-full ${method === 'CASH' ? 'bg-gold-500' : method === 'QRIS' ? 'bg-blue-500' : 'bg-green-500'}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-zinc-900/40 p-8 rounded-3xl border border-zinc-100 dark:border-white/5 shadow-sm">
            <h3 className="font-serif font-bold text-lg uppercase tracking-wider mb-6">Sumber Pendapatan</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-gold-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest leading-none text-zinc-600 dark:text-zinc-400">Layanan</span>
                </div>
                <span className="text-sm font-mono font-bold text-zinc-900 dark:text-white">Rp {data.summary.serviceRevenue.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-purple-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest leading-none text-zinc-600 dark:text-zinc-400">Produk</span>
                </div>
                <span className="text-sm font-mono font-bold text-zinc-900 dark:text-white">Rp {data.summary.productRevenue.toLocaleString("id-ID")}</span>
              </div>
              
              <div className="h-4 flex rounded-full overflow-hidden mt-4">
                <div className="bg-gold-500 h-full" style={{ width: `${(data.summary.serviceRevenue / (data.summary.totalRevenue || 1)) * 100}%` }} />
                <div className="bg-purple-500 h-full" style={{ width: `${(data.summary.productRevenue / (data.summary.totalRevenue || 1)) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shift History Table */}
      <div className="bg-white dark:bg-zinc-900/40 rounded-3xl border border-zinc-100 dark:border-white/5 overflow-hidden">
        <div className="p-8 border-b border-zinc-100 dark:border-white/5 flex justify-between items-center bg-zinc-50 dark:bg-zinc-800/20">
          <h3 className="font-serif font-bold text-lg uppercase tracking-wider">Riwayat Shift & Rekonsiliasi</h3>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Total {data.shifts.length} Shift</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-white/5 text-[9px] font-black uppercase tracking-widest text-zinc-500">
                <th className="px-8 py-6">Staff</th>
                <th className="px-8 py-6">Mulai</th>
                <th className="px-8 py-6">Selesai</th>
                <th className="px-8 py-6">Saldo Awal</th>
                <th className="px-8 py-6">Saldo Akhir</th>
                <th className="px-8 py-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/5">
              {data.shifts.map((shift) => (
                <tr key={shift.id} className="text-xs group hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-8 py-6 font-bold uppercase tracking-wider text-gold-500">{shift.user}</td>
                  <td className="px-8 py-6 text-zinc-600 dark:text-zinc-400 font-mono">{format(new Date(shift.openedAt), 'dd/MM HH:mm')}</td>
                  <td className="px-8 py-6 text-zinc-600 dark:text-zinc-400 font-mono">
                    {shift.closedAt ? format(new Date(shift.closedAt), 'dd/MM HH:mm') : '-'}
                  </td>
                  <td className="px-8 py-6 font-mono">Rp {shift.openingBalance.toLocaleString("id-ID")}</td>
                  <td className="px-8 py-6 font-mono">
                    {shift.closingBalance ? `Rp ${shift.closingBalance.toLocaleString("id-ID")}` : '-'}
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${
                      shift.status === 'OPEN' ? 'border-yellow-500/20 text-yellow-500' : 'border-green-500/20 text-green-500'
                    }`}>
                      {shift.status === 'OPEN' ? 'Berjalan' : 'Selesai'}
                    </span>
                  </td>
                </tr>
              ))}
              {data.shifts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-12 text-center text-zinc-500 italic uppercase font-bold tracking-widest opacity-50">
                    Tidak ada data shift dalam periode ini
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Simple helper to parse ISO string
function parseISO(iso: string) {
  return new Date(iso);
}
