"use client";

import { useState, useEffect } from "react";
import { User, Award, Calendar, ChevronRight, LogOut, Loader2, Scissors, Flower2 } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { motion } from "framer-motion";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  points: number;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (err) {
      console.error("Gagal mengambil profil:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center space-y-4">
        <p className="text-zinc-500 uppercase tracking-widest font-black text-xs">Sesi Berakhir</p>
        <Link href="/login" className="px-8 py-3 bg-gold-600 text-black font-black uppercase tracking-widest text-xs rounded-full">
          Login Kembali
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      {/* Header Profile */}
      <div className="relative h-64 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gold-900/20 to-black z-0" />
        <div className="max-w-4xl mx-auto px-6 pt-16 relative z-10 flex flex-col items-center text-center space-y-4">
          <div className="w-24 h-24 rounded-full bg-zinc-900 border-2 border-gold-500/30 flex items-center justify-center shadow-2xl">
            <User className="w-12 h-12 text-gold-500" />
          </div>
          <div>
            <h1 className="text-3xl font-serif text-white">{profile.name}</h1>
            <p className="text-zinc-500 text-xs uppercase tracking-[0.3em] mt-1">{profile.email}</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 -mt-12 relative z-20 space-y-8">
        {/* Loyalty Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900 border border-gold-500/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-gold-500/10 transition-colors" />
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-gold-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gold-500">Poin PapanMe</span>
              </div>
              <p className="text-5xl font-mono font-bold text-white tracking-tighter">
                {profile.points.toLocaleString("id-ID")}
              </p>
              <p className="text-zinc-500 text-[10px] uppercase tracking-widest leading-none">
                Gunakan poin Anda untuk potongan harga layanan & produk
              </p>
            </div>
            
            <div className="flex gap-4">
              <Link 
                href="/booking" 
                className="px-6 py-4 bg-gold-600 hover:bg-gold-500 text-black font-black uppercase tracking-widest text-[10px] rounded-xl transition-all shadow-lg"
              >
                Booking Sekarang
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/profile/bookings" className="group">
            <div className="bg-zinc-900/50 border border-white/5 p-6 rounded-2xl hover:border-gold-500/30 transition-all flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-gold-500 group-hover:bg-gold-500 group-hover:text-black transition-colors">
                  <Calendar size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider">Riwayat Pesanan</h3>
                  <p className="text-zinc-500 text-[10px]">Lihat pesanan Anda sebelumnya</p>
                </div>
              </div>
              <ChevronRight className="text-zinc-700 group-hover:text-gold-500 transition-colors" />
            </div>
          </Link>

          <button onClick={() => signOut()} className="group text-left">
            <div className="bg-zinc-900/50 border border-white/5 p-6 rounded-2xl hover:border-red-500/30 transition-all flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:bg-red-500 group-hover:text-white transition-colors">
                  <LogOut size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-zinc-400 group-hover:text-white transition-colors">Keluar</h3>
                  <p className="text-zinc-600 text-[10px]">Akhiri sesi Anda sekarang</p>
                </div>
              </div>
              <ChevronRight className="text-zinc-700 group-hover:text-red-500 transition-colors" />
            </div>
          </button>
        </div>
      </div>
      
      {/* Bottom Nav Placeholder / Back to Home */}
      <div className="fixed bottom-8 left-0 w-full flex justify-center z-50">
        <Link href="/" className="px-8 py-3 bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-all">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
