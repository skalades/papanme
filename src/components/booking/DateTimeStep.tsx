"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { format, addDays, isSameDay } from "date-fns";
import { Clock, Calendar as CalendarIcon } from "lucide-react";

interface DateTimeStepProps {
  selectedDate: Date | null;
  selectedTime: string | null;
  onSelectDate: (date: Date) => void;
  onSelectTime: (time: string) => void;
  onNext: () => void;
}

const timeSlots = [
  "09:00", "10:00", "11:00", "12:00", 
  "13:00", "14:00", "15:00", "16:00", 
  "17:00", "18:00", "19:00", "20:00"
];

export default function DateTimeStep({ selectedDate, selectedTime, onSelectDate, onSelectTime, onNext }: DateTimeStepProps) {
  const [dates] = useState(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)));

  return (
    <div className="space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-3xl md:text-5xl font-serif text-gold-400">Pilih Jadwal</h2>
        <p className="text-zinc-500 uppercase tracking-widest text-xs font-bold">Langkah 3 dari 4</p>
      </div>

      <div className="space-y-8">
        {/* Date Selection */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-gold-500 mb-4">
            <CalendarIcon size={20} />
            <span className="text-xs font-bold uppercase tracking-widest">Pilih Tanggal</span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
            {dates.map((date) => {
              const isActive = selectedDate && isSameDay(date, selectedDate);
              return (
                <button
                  key={date.toISOString()}
                  onClick={() => onSelectDate(date)}
                  className={`flex flex-col items-center justify-center min-w-[80px] h-24 border transition-all snap-start ${
                    isActive 
                      ? 'bg-gold-500/10 border-gold-500 shadow-lg' 
                      : 'bg-white dark:bg-zinc-900 border-zinc-100 dark:border-white/5 hover:border-white/20'
                  }`}
                >
                  <span className={`text-[10px] uppercase tracking-tighter mb-1 ${isActive ? 'text-gold-400' : 'text-zinc-500'}`}>
                    {format(date, 'eee')}
                  </span>
                  <span className={`text-2xl font-serif ${isActive ? 'text-gold-500' : ''}`}>
                    {format(date, 'dd')}
                  </span>
                  <span className="text-[10px] text-zinc-600 mt-1 uppercase">
                    {format(date, 'MMM')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Selection */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-gold-500 mb-4">
            <Clock size={20} />
            <span className="text-xs font-bold uppercase tracking-widest">Pilih Jam</span>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {timeSlots.map((time) => {
              const isActive = selectedTime === time;
              return (
                <button
                  key={time}
                  onClick={() => onSelectTime(time)}
                  className={`py-4 border transition-all text-center font-bold tracking-widest text-sm ${
                    isActive 
                      ? 'bg-gold-500/10 border-gold-500 text-gold-500 shadow-lg' 
                      : 'bg-white dark:bg-zinc-900 border-zinc-100 dark:border-white/5 hover:border-white/20 text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex justify-center mt-12">
        <button
          disabled={!selectedDate || !selectedTime}
          onClick={onNext}
          className={`px-12 py-4 font-black uppercase tracking-[0.2em] transition-all ${
            selectedDate && selectedTime
              ? 'bg-gold-600 text-black hover:bg-gold-500 hover:scale-105 cursor-pointer shadow-xl' 
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50'
          }`}
        >
          Konfirmasi Pesanan
        </button>
      </div>
    </div>
  );
}
