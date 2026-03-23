"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Loader2 } from "lucide-react";
import CategoryStep from "@/components/booking/CategoryStep";
import ServiceStep from "@/components/booking/ServiceStep";
import DateTimeStep from "@/components/booking/DateTimeStep";
import ConfirmStep from "@/components/booking/ConfirmStep";
import SuccessStep from "@/components/booking/SuccessStep";

type Step = 'category' | 'service' | 'datetime' | 'confirm' | 'success';

interface BookingData {
  category: 'barber-cat' | 'reflex-cat' | null;
  serviceId: string | null;
  date: Date | null;
  time: string | null;
  name: string;
  phone: string;
  notes: string;
  id?: string;
  serviceName?: string;
  price?: number;
}

export default function BookingPage() {
  const [step, setStep] = useState<Step>('category');
  const [services, setServices] = useState<any[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [bookingData, setBookingData] = useState<BookingData>({
    category: null,
    serviceId: null,
    date: null,
    time: null,
    name: "",
    phone: "",
    notes: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch services when category changes
  useEffect(() => {
    if (bookingData.category) {
      setIsLoadingServices(true);
      fetch(`/api/services?categoryId=${bookingData.category}`)
        .then(res => res.json())
        .then(data => {
          setServices(data);
          setIsLoadingServices(false);
        })
        .catch(err => {
          console.error("Error fetching services:", err);
          setIsLoadingServices(false);
        });
    }
  }, [bookingData.category]);

  const handleCategorySelect = (category: 'barber-cat' | 'reflex-cat') => {
    setBookingData({ ...bookingData, category, serviceId: null });
    setStep('service');
  };

  const handleServiceSelect = (serviceId: string) => {
    setBookingData({ ...bookingData, serviceId });
  };

  const selectedService = services.find(s => s.id === bookingData.serviceId);
  const selectedServiceName = selectedService?.name || "";
  const selectedServicePrice = Number(selectedService?.price) || 0;

  const handleNextToDateTime = () => {
    setStep('datetime');
  };

  const handleDateSelect = (date: Date) => {
    setBookingData({ ...bookingData, date, time: null });
  };

  const handleTimeSelect = (time: string) => {
    setBookingData({ ...bookingData, time });
  };

  const handleNextToConfirm = () => {
    setStep('confirm');
  };

  const handleFinalSubmit = async (details: { name: string; phone: string; notes: string }) => {
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...bookingData,
          ...details,
          totalAmount: selectedServicePrice,
          date: bookingData.date?.toISOString(),
          startTime: bookingData.time,
        }),
      });

      if (!response.ok) throw new Error("Gagal membuat pesanan");

      const result = await response.json();
      
      setBookingData({ 
        ...bookingData, 
        ...details, 
        id: result.id,
        serviceName: selectedServiceName,
        price: selectedServicePrice
      });
      setStep('success');
    } catch (error) {
      alert("Terjadi kesalahan saat membuat pesanan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const goBack = () => {
    if (step === 'service') setStep('category');
    if (step === 'datetime') setStep('service');
    if (step === 'confirm') setStep('datetime');
  };

  const categoryLabel = bookingData.category === 'barber-cat' ? 'Barbershop' : 'Reflexology';

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-white selection:bg-gold-500 selection:text-black font-sans">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-black/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-tighter text-gold-500 italic">
            PAPA & ME
          </Link>
          <div className="hidden md:flex gap-2 items-center text-zinc-600 text-[10px] tracking-widest font-bold uppercase">
            <span className={step === 'category' ? 'text-gold-500' : ''}>Kategori</span>
            <span className="h-px w-8 bg-white/10" />
            <span className={step === 'service' ? 'text-gold-500' : ''}>Layanan</span>
            <span className="h-px w-8 bg-white/10" />
            <span className={step === 'datetime' ? 'text-gold-500' : ''}>Jadwal</span>
            <span className="h-px w-8 bg-white/10" />
            <span className={step === 'confirm' ? 'text-gold-500' : ''}>Konfirmasi</span>
          </div>
          <Link href="/" className="text-zinc-500 hover:text-zinc-900 dark:text-white transition-colors text-xs font-bold tracking-widest uppercase">
            Batal
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 md:py-24">
        {step !== 'category' && step !== 'success' && (
          <button 
            onClick={goBack}
            className="mb-8 flex items-center gap-2 text-gold-500 hover:text-gold-400 transition-colors uppercase tracking-widest text-xs font-bold"
          >
            <ChevronLeft size={16} /> Kembali
          </button>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {step === 'category' && (
              <CategoryStep onSelect={handleCategorySelect} />
            )}
            
            {step === 'service' && bookingData.category && (
              <>
                {isLoadingServices ? (
                  <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <Loader2 className="animate-spin text-gold-500" size={48} />
                    <p className="text-zinc-500 font-serif italic">Memuat layanan...</p>
                  </div>
                ) : (
                  <ServiceStep 
                    categoryName={categoryLabel}
                    services={services}
                    selectedServiceId={bookingData.serviceId}
                    onSelect={handleServiceSelect}
                    onNext={handleNextToDateTime}
                  />
                )}
              </>
            )}

            {step === 'datetime' && (
              <DateTimeStep 
                selectedDate={bookingData.date}
                selectedTime={bookingData.time}
                onSelectDate={handleDateSelect}
                onSelectTime={handleTimeSelect}
                onNext={handleNextToConfirm}
              />
            )}

            {step === 'confirm' && (
              <ConfirmStep 
                data={{
                  ...bookingData,
                  serviceName: selectedServiceName,
                  price: selectedServicePrice
                }}
                onSubmit={handleFinalSubmit}
                isSubmitting={isSubmitting}
              />
            )}

            {step === 'success' && (
              <SuccessStep data={{
                ...bookingData,
                serviceName: selectedServiceName,
              }} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
