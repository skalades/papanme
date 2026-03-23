"use client";

import { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, Users, ClipboardList, Package, Settings, LogOut, Menu, X, Wallet, Power } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/ThemeToggle";
import DenominationModal from "./DenominationModal";

export default function POSLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isDenomModalOpen, setIsDenomModalOpen] = useState(false);
  const [activeShift, setActiveShift] = useState<any>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    fetchActiveShift();
  }, [pathname]);

  const fetchActiveShift = async () => {
    try {
      const res = await fetch("/api/pos/shift");
      if (res.ok) {
        const data = await res.json();
        setActiveShift(data);
      }
    } catch (err) {
      console.error("Failed to fetch shift:", err);
    }
  };

  const handleCloseShift = async (total: number, denominations: any) => {
    try {
      setClosing(true);
      const res = await fetch("/api/pos/shift", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          closingBalance: total,
          denominations,
        }),
      });

      if (res.ok) {
        setIsDenomModalOpen(false);
        setActiveShift(null);
        router.push("/pos");
      } else {
        const data = await res.json();
        alert(data.error || "Gagal menutup shift");
      }
    } catch (err) {
      console.error("Shift closing failed:", err);
      alert("Terjadi kesalahan koneksi");
    } finally {
      setClosing(false);
    }
  };


  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-white flex flex-col font-sans selection:bg-gold-500 selection:text-black transition-colors duration-300">
      {/* Top Bar - Mobile Header */}
      <header className="h-20 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-100 dark:border-white/5 flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Link href="/pos" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gold-500 rounded-2xl flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform">
              <span className="text-black font-black text-sm">P</span>
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-xl text-gold-500 tracking-tighter leading-none">PAPA & ME</span>
              <span className="text-[8px] uppercase tracking-[0.3em] font-black text-zinc-500">Cashier POS</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {activeShift && (
            <button 
              onClick={() => setIsDenomModalOpen(true)}
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl border border-red-500/20 transition-all group"
            >
              <Power size={16} className="group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest">Tutup Shift</span>
            </button>
          )}
          
          <div className="h-8 w-[1px] bg-zinc-200 dark:bg-white/10 mx-1 hidden md:block" />
          
          <ThemeToggle />
          
          <button 
            onClick={() => signOut({ callbackUrl: '/login' })} 
            className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
            title="Keluar"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pb-32 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200 dark:border-white/10 px-4 py-3 z-50 flex items-center gap-2 h-20 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] w-[calc(100%-2rem)] max-w-lg">
        <Suspense fallback={<div className="flex-1" />}>
          <NavigationItems pathname={pathname} />
        </Suspense>
        
        {/* Mobile Toggle Shift (if needed) */}
        {activeShift && (
          <button 
            onClick={() => setIsDenomModalOpen(true)}
            className="md:hidden flex flex-col items-center justify-center gap-1.5 p-2 rounded-2xl flex-1 text-red-500"
          >
            <Power size={22} />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">Off</span>
          </button>
        )}
      </nav>

      {/* Modals */}
      <DenominationModal 
        isOpen={isDenomModalOpen}
        onClose={() => setIsDenomModalOpen(false)}
        onConfirm={handleCloseShift}
        loading={closing}
      />
    </div>
  );
}

function NavigationItems({ pathname }: { pathname: string }) {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab');

  const menuItems = [
    { icon: LayoutDashboard, label: "Home", href: "/pos" },
    { icon: Users, label: "Antrian", href: "/pos/queue?tab=ANTRIAN" },
    { icon: Wallet, label: "Kasir", href: "/pos/queue?tab=PAYMENT" },
    { icon: Package, label: "Stok", href: "/pos/inventory" },
    { icon: ClipboardList, label: "Laporan", href: "/pos/reports" },
  ];

  return (
    <>
      {menuItems.map((item) => {
        const itemTab = item.href.includes('tab=') ? new URLSearchParams(item.href.split('?')[1]).get('tab') : null;
        const isActive = pathname === item.href.split('?')[0] && (itemTab ? currentTab === itemTab : !currentTab);

        return (
          <Link
            key={item.label}
            href={item.href}
            className={`flex flex-col items-center justify-center gap-1.5 transition-all p-2 rounded-2xl flex-1 relative ${
              isActive 
                ? 'text-gold-500' 
                : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <item.icon size={22} className={isActive ? 'stroke-[2.5]' : 'stroke-[1.5]'} />
            <span className={`text-[8px] font-black uppercase tracking-[0.2em] ${
              isActive ? 'opacity-100' : 'opacity-60'
            }`}>
              {item.label}
            </span>
            {isActive && (
              <motion.div 
                layoutId="activeTabIndicator"
                className="absolute -bottom-1 w-1 h-1 bg-gold-500 rounded-full"
              />
            )}
          </Link>
        );
      })}
    </>
  );
}
