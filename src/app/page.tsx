"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { MessageCircle, MapPin, Clock, Phone, ChevronRight } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";

const services = {
  barber: [
    { name: "Gentelman Cut", price: "Rp 35k", desc: "Hair Consultant, Potong Rambut, Hot Towel, Pijat, Tonic, Pomade - Tanpa Keramas" },
    { name: "Premium Cut", price: "Rp 40k", desc: "Hair Consultant, Potong Rambut, Hot Towel, Pijat, Tonic, Pomade, Keramas - Free Hot Chocolate" },
    { name: "Paket Sultan", price: "Rp 100k", desc: "Premium Cut + Black Mask + Ear Candle" },
    { name: "Hair Tatto", price: "Rp 10k", desc: "Professional hair art and patterns." },
    { name: "Kids Cut", price: "Rp 35k", desc: "Patient and stylish cut for children." },
    { name: "Gentlemen Shave", price: "Rp 30k", desc: "Classic hot towel shave." },
    { name: "Creambath", price: "Rp 50k", desc: "Traditional hair and scalp treatment." },
    { name: "Highlight", price: "Rp 170k", desc: "Professional hair highlighting." },
    { name: "Full Block", price: "Rp 300k", desc: "Bleaching + Coloring for a bold look." },
    { name: "Black Mask", price: "Rp 30k", desc: "Deep pore cleansing treatment." },
    { name: "Ear Candle", price: "Rp 30k", desc: "Relaxing ear hygiene therapy." },
  ],
  reflex: [
    { name: "Reflexology 60'", price: "Rp 70k", desc: "Kaki + Punggung + Kepala + Free Wedang Jahe" },
    { name: "Reflexology 90'", price: "Rp 90k", desc: "Kaki + Tangan + Punggung + Kepala + Free Wedang Jahe" },
    { name: "Thai Massage", price: "Rp 120k", desc: "90 Minutes of deep stretching and relaxation." },
    { name: "Traditional Massage 60'", price: "Rp 80k", desc: "Classic therapeutic full body massage." },
    { name: "Kombinasi", price: "Rp 95k", desc: "Refleksi + Full Massage 60 Menit" },
    { name: "Paket Happy Kids", price: "Rp 110k", desc: "Massage 30' + Body Scrub + Masker + Mandi (Usia 5-9 Thn)" },
    { name: "Body Scrub + Mask + Mandi", price: "Rp 90k", desc: "Complete skin rejuvenation treatment." },
    { name: "Paket 1", price: "Rp 135k", desc: "Massage 30' + Body Scrub + Body Mask + Mandi" },
    { name: "Shiatsu", price: "Rp 70k", desc: "Traditional Japanese pressure point therapy." },
    { name: "Totok Aura", price: "Rp 50k", desc: "Facial pressure point for natural glow." },
    { name: "Paket Pra Nikah", price: "Rp 325k", desc: "Comprehensive Pre-wedding treatment package." },
  ]
};

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-white font-sans selection:bg-gold-500 selection:text-black scroll-smooth">
      {/* WhatsApp Floating Button (Desktop Only) */}
      <Link 
        href="https://wa.me/628XXXXXXXXXX" 
        target="_blank"
        className="hidden md:flex fixed bottom-8 right-8 z-[100] bg-[#25D366] p-4 rounded-full shadow-2xl hover:scale-110 transition-transform items-center gap-2 group"
      >
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 font-bold whitespace-nowrap text-white">Chat Kami</span>
        <MessageCircle size={28} className="text-white" />
      </Link>

      <BottomNav />

      <nav className="fixed top-0 w-full z-50 bg-zinc-50 dark:bg-black/80 backdrop-blur-md border-b border-zinc-200 dark:border-white/10 uppercase tracking-[0.2em] text-xs font-inter">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="font-bold text-xl tracking-tighter text-gold-500 italic">PAPA & ME</div>
          <div className="hidden md:flex gap-8">
            <Link href="#services" className="hover:text-gold-400 transition-colors">Services</Link>
            <Link href="#about" className="hover:text-gold-400 transition-colors">About</Link>
            <Link href="#contact" className="hover:text-gold-400 transition-colors">Contact</Link>
          </div>
          <Link href="/booking" className="bg-gold-600 hover:bg-gold-500 text-black px-6 py-2 font-bold transition-all duration-300 transform hover:scale-105">
            BOOK NOW
          </Link>
        </div>
      </nav>

      <main>
        {/* Dual Hero Section */}
        <section className="relative h-screen flex flex-col md:flex-row overflow-hidden border-b border-zinc-200 dark:border-white/10">
          {/* Barbershop Side */}
          <motion.div 
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative flex-1 group cursor-pointer overflow-hidden border-r border-zinc-100 dark:border-white/5"
          >
            <div className="absolute inset-0 bg-zinc-50 dark:bg-black/40 group-hover:bg-zinc-50 dark:bg-black/20 transition-all duration-700 z-10" />
            <Image
              src="/images/papa-and-me-barber.png"
              alt="Premium Barbershop"
              fill
              className="object-cover transition-transform duration-1000 group-hover:scale-110"
              priority
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 p-8 text-center bg-gradient-to-t from-black/80 via-transparent to-transparent">
              <span className="text-gold-500 font-bold tracking-[0.4em] mb-4 text-xs">LEVEL 1</span>
              <h2 className="text-5xl md:text-7xl font-serif mb-6 transition-all duration-500">BARBERSHOP</h2>
              <p className="max-w-md text-zinc-600 dark:text-zinc-300 mb-8 opacity-80 group-hover:opacity-100 transition-all duration-500">
                Premium grooming, classic cuts, and modern styling for gentlemen who value precision.
              </p>
              <Link href="#barber-services" className="px-8 py-3 border border-gold-500 text-gold-500 hover:bg-gold-500 hover:text-black transition-all duration-300 font-bold tracking-widest text-sm">
                EXPLORE MENU
              </Link>
            </div>
          </motion.div>

          {/* Reflexology Side */}
          <motion.div 
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative flex-1 group cursor-pointer overflow-hidden"
          >
            <div className="absolute inset-0 bg-zinc-50 dark:bg-black/40 group-hover:bg-zinc-50 dark:bg-black/20 transition-all duration-700 z-10" />
            <Image
              src="/images/papa-and-me-reflex.png"
              alt="Family Reflexology"
              fill
              className="object-cover transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 p-8 text-center bg-gradient-to-t from-black/80 via-transparent to-transparent">
              <span className="text-gold-500 font-bold tracking-[0.4em] mb-4 text-xs">LEVEL 2</span>
              <h2 className="text-5xl md:text-7xl font-serif mb-6 transition-all duration-500">REFLEXOLOGY</h2>
              <p className="max-w-md text-zinc-600 dark:text-zinc-300 mb-8 opacity-80 group-hover:opacity-100 transition-all duration-500">
                Unwind and rejuvenate with our family reflexology, shiatsu, and therapeutic body massage.
              </p>
              <Link href="#reflex-services" className="px-8 py-3 border border-gold-500 text-gold-500 hover:bg-gold-500 hover:text-black transition-all duration-300 font-bold tracking-widest text-sm">
                RELAX MENU
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Services Showcase */}
        <section id="services" className="py-32 bg-zinc-950">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-24">
              {/* Barber Column */}
              <div id="barber-services" className="space-y-12">
                <div className="flex items-center gap-4">
                  <div className="h-px flex-1 bg-gold-900" />
                  <h3 className="text-2xl font-serif italic text-gold-400">Barbershop Lt. 1</h3>
                  <div className="h-px flex-1 bg-gold-900" />
                </div>
                <div className="space-y-8">
                  {services.barber.map((item, i) => (
                    <motion.div 
                      whileInView={{ opacity: 1, y: 0 }}
                      initial={{ opacity: 0, y: 20 }}
                      transition={{ delay: i * 0.1 }}
                      key={item.name} 
                      className="group flex justify-between items-start border-b border-zinc-100 dark:border-white/5 pb-6 hover:border-gold-800 transition-colors"
                    >
                      <div>
                        <h4 className="text-xl font-bold group-hover:text-gold-500 transition-colors uppercase tracking-wider">{item.name}</h4>
                        <p className="text-zinc-500 text-sm mt-1">{item.desc}</p>
                      </div>
                      <span className="text-gold-500 font-bold font-serif text-lg">{item.price}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Reflexology Column */}
              <div id="reflex-services" className="space-y-12">
                <div className="flex items-center gap-4">
                  <div className="h-px flex-1 bg-gold-900" />
                  <h3 className="text-2xl font-serif italic text-gold-400">Reflexology Lt. 2</h3>
                  <div className="h-px flex-1 bg-gold-900" />
                </div>
                <div className="space-y-8">
                  {services.reflex.map((item, i) => (
                    <motion.div 
                      whileInView={{ opacity: 1, y: 0 }}
                      initial={{ opacity: 0, y: 20 }}
                      transition={{ delay: i * 0.1 }}
                      key={item.name} 
                      className="group flex justify-between items-start border-b border-zinc-100 dark:border-white/5 pb-6 hover:border-gold-800 transition-colors"
                    >
                      <div>
                        <h4 className="text-xl font-bold group-hover:text-gold-500 transition-colors uppercase tracking-wider">{item.name}</h4>
                        <p className="text-zinc-500 text-sm mt-1">{item.desc}</p>
                      </div>
                      <span className="text-gold-500 font-bold font-serif text-lg">{item.price}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-20 text-center">
              <Link href="/booking" className="inline-flex items-center gap-2 px-12 py-5 bg-gold-600 hover:bg-gold-500 text-black font-black tracking-[0.2em] transition-all group">
                RESERVE YOUR SPOT <ChevronRight className="group-hover:translate-x-2 transition-transform" />
              </Link>
            </div>
          </div>
        </section>

        {/* Info Section */}
        <section id="contact" className="py-24 bg-zinc-50 dark:bg-black border-y border-zinc-100 dark:border-white/5">
          <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-12 text-center">
            <div className="space-y-4">
              <div className="flex justify-center text-gold-500 mb-4"><Clock size={32} /></div>
              <h3 className="text-gold-500 text-xs font-bold tracking-widest uppercase">Opening Hours</h3>
              <p className="text-xl">Every Day: 09:00 — 21:00</p>
              <p className="text-zinc-500 text-sm italic">Open throughout Ramadhan.</p>
            </div>
            <div className="space-y-4">
              <div className="flex justify-center text-gold-500 mb-4"><MapPin size={32} /></div>
              <h3 className="text-gold-500 text-xs font-bold tracking-widest uppercase">Location</h3>
              <p className="text-xl">Jl. Terusan Pembangunan No.7</p>
              <p className="text-zinc-500 text-sm">Garut, Jawa Barat 44151</p>
            </div>
            <div className="space-y-4">
              <div className="flex justify-center text-gold-500 mb-4"><Phone size={32} /></div>
              <h3 className="text-gold-500 text-xs font-bold tracking-widest uppercase">Contact</h3>
              <p className="text-xl">+62 8XX XXXX XXXX</p>
              <p className="text-zinc-500 text-sm">Walk-ins are welcome.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t border-zinc-100 dark:border-white/5 text-center text-zinc-600 text-[10px] tracking-[0.5em] uppercase">
        &copy; {new Date().getFullYear()} PAPA & ME PREMIUM BARBERSHOP & FAMILY REFLEXOLOGY.
      </footer>
    </div>
  );
}
