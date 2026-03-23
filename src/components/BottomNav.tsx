"use client";

import { motion } from "framer-motion";
import { Home, Scissors, Calendar, Info, MessageCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { icon: Home, label: "Home", href: "#" },
  { icon: Scissors, label: "Services", href: "#services" },
  { icon: Calendar, label: "Book", href: "/booking" },
  { icon: Info, label: "Contact", href: "#contact" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm">
      <motion.nav 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
        className="bg-black/60 dark:bg-zinc-900/60 backdrop-blur-xl border border-white/10 rounded-[2rem] p-4 flex items-center justify-around shadow-2xl relative overflow-hidden"
      >
        {/* Glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />
        
        {navItems.map((item) => (
          <Link 
            key={item.label} 
            href={item.href}
            className="flex flex-col items-center gap-1 group relative py-1"
          >
            <item.icon 
              size={20} 
              className="text-zinc-400 group-hover:text-gold-500 transition-colors" 
            />
            <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-gold-500 transition-colors">
              {item.label}
            </span>
            
            {/* Active Indicator (simplified for landing page anchors) */}
            <motion.div 
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-gold-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </Link>
        ))}

        {/* Separator */}
        <div className="w-px h-8 bg-white/5 mx-2" />

        {/* Floating WA alternative for Nav */}
        <Link 
          href="https://wa.me/628XXXXXXXXXX" 
          target="_blank"
          className="w-12 h-12 bg-gold-600 rounded-2xl flex items-center justify-center text-black shadow-lg shadow-gold-600/20 active:scale-95 transition-transform"
        >
          <MessageCircle size={24} />
        </Link>
      </motion.nav>
    </div>
  );
}
