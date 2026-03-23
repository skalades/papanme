"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Lock, User, Scissors } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email: username,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Username atau Password salah.");
        console.error("Login Result Error:", result.error);
      } else if (result?.ok) {
        // Fetch session to check role
        const session = await getSession();
        const role = (session?.user as any)?.role;

        if (role === "SUPER_ADMIN" || role === "ADMIN") {
          window.location.href = "/admin";
        } else if (role === "BARBER" || role === "KASIR") {
          window.location.href = "/pos/queue";
        } else {
          // Default for CUSTOMER
          window.location.href = "/booking";
        }
      }
    } catch (err) {
      console.error("Login catch error:", err);
      setError("Terjadi kesalahan saat login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center p-6 selection:bg-gold-500 selection:text-black">
      <div className="w-full max-w-md space-y-8">
        {/* Logo & Header */}
        <div className="text-center space-y-4">
          <Link href="/" className="inline-flex flex-col items-center group">
            <div className="w-16 h-16 bg-gold-500 rounded-full flex items-center justify-center mb-4 shadow-[0_0_40px_rgba(212,175,55,0.3)] group-hover:scale-110 transition-transform">
              <Scissors size={32} className="text-black stroke-[2.5]" />
            </div>
            <h1 className="text-4xl font-serif font-bold tracking-tighter text-zinc-900 dark:text-white">
              PAPA <span className="text-gold-500">&</span> ME
            </h1>
          </Link>
          <p className="text-zinc-500 uppercase tracking-[0.3em] text-[10px] font-black">Management System</p>
        </div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-zinc-900/50 border border-zinc-100 dark:border-white/5 p-10 space-y-8 backdrop-blur-xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 p-4 text-red-500 text-xs text-center uppercase tracking-widest font-bold">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest flex items-center gap-2 px-1">
                <User size={14} className="text-gold-500" /> Username
              </label>
              <input
                required
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 p-4 focus:border-gold-500 outline-none transition-all text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:text-zinc-800"
                placeholder="admin"
              />
            </div>

            <div className="space-y-2">
              <label className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest flex items-center gap-2 px-1">
                <Lock size={14} className="text-gold-500" /> Password
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 p-4 focus:border-gold-500 outline-none transition-all text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:text-zinc-800"
                placeholder="••••••••"
              />
            </div>

            <button
              disabled={isLoading}
              type="submit"
              className={`w-full py-5 font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 border ${
                isLoading 
                  ? 'bg-zinc-100 dark:bg-zinc-800 border-zinc-100 dark:border-white/5 text-zinc-500 cursor-not-allowed' 
                  : 'bg-gold-500 border-gold-400 text-black hover:bg-gold-400 shadow-[0_10px_40px_rgba(212,175,55,0.2)]'
              }`}
            >
              {isLoading ? 'MEMPROSES...' : 'LOGIN INTERNAL'}
            </button>
          </form>

          <div className="pt-6 border-t border-zinc-100 dark:border-white/5 text-center">
            <Link href="/" className="text-zinc-600 hover:text-zinc-900 dark:text-white transition-colors text-[10px] uppercase font-black tracking-widest">
              ← Kembali ke Website
            </Link>
          </div>
        </motion.div>

        {/* Footer Info */}
        <p className="text-center text-[10px] text-zinc-700 uppercase tracking-widest font-medium">
          Premium Grooming & Relaxation System v1.0
        </p>
      </div>
    </div>
  );
}
