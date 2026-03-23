"use client";

import { useState, useEffect } from "react";
import { X, UserPlus, Scissors, Flower2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface Service {
  id: string;
  name: string;
  price: number;
  categoryId: string;
}

interface Staff {
  id: string;
  name: string;
  categoryId: string;
}

interface WalkInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: any) => void;
  staffList: Staff[];
  loading?: boolean;
}

export default function WalkInModal({ isOpen, onClose, onConfirm, staffList, loading }: WalkInModalProps) {
  const [step, setStep] = useState(1); // 1: Category, 2: Service, 3: Staff & Customer
  const [selectedCategory, setSelectedCategory] = useState<'barber' | 'reflex' | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [customerName, setCustomerName] = useState("Walk-in Customer");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fetchingServices, setFetchingServices] = useState(false);

  useEffect(() => {
    if (selectedCategory) {
      fetchServices(selectedCategory === 'barber' ? 'barber-cat' : 'reflex-cat');
    }
  }, [selectedCategory]);

  const fetchServices = async (catId: string) => {
    try {
      setFetchingServices(true);
      const res = await fetch(`/api/services?categoryId=${catId}`);
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch (err) {
      console.error("Failed to fetch services:", err);
    } finally {
      setFetchingServices(false);
    }
  };

  const handleConfirm = () => {
    if (!selectedService || !selectedStaff) return;
    onConfirm({
      serviceId: selectedService.id,
      staffId: selectedStaff.id,
      customerName,
      customerPhone,
      totalAmount: selectedService.price
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-zinc-100 dark:border-white/5 flex justify-between items-center bg-zinc-50 dark:bg-zinc-800/50">
          <div className="space-y-1">
            <h3 className="text-xl font-serif">Tambah Walk-in</h3>
            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Layanan langsung di outlet</p>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-500 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 && (
            <div className="space-y-6">
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Pilih Kategori Layanan</p>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => { setSelectedCategory('barber'); setStep(2); }}
                  className="flex flex-col items-center justify-center p-8 bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-white/5 rounded-2xl hover:border-gold-500 transition-all group"
                >
                  <Scissors className="w-12 h-12 text-gold-500 mb-4 group-hover:scale-110 transition-transform" />
                  <span className="font-bold uppercase tracking-widest text-xs">Barbershop</span>
                </button>
                <button 
                  onClick={() => { setSelectedCategory('reflex'); setStep(2); }}
                  className="flex flex-col items-center justify-center p-8 bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-white/5 rounded-2xl hover:border-gold-500 transition-all group"
                >
                  <Flower2 className="w-12 h-12 text-gold-500 mb-4 group-hover:scale-110 transition-transform" />
                  <span className="font-bold uppercase tracking-widest text-xs">Reflexology</span>
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <button onClick={() => setStep(1)} className="text-[10px] text-gold-500 uppercase font-black tracking-widest hover:underline">← Kembali</button>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Pilih Layanan {selectedCategory === 'barber' ? 'Barber' : 'Reflex'}</p>
              </div>
              
              {fetchingServices ? (
                <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-gold-500" /></div>
              ) : (
                <div className="grid gap-3 max-h-[400px] overflow-y-auto pr-2">
                  {services.map(service => (
                    <button 
                      key={service.id}
                      onClick={() => { setSelectedService(service); setStep(3); }}
                      className="w-full text-left p-4 bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-white/5 rounded-xl hover:border-gold-500 transition-all flex justify-between items-center group"
                    >
                      <span className="font-bold uppercase tracking-widest text-xs">{service.name}</span>
                      <span className="font-mono text-gold-500 font-bold">Rp {Number(service.price).toLocaleString("id-ID")}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/5 pb-4">
                <button onClick={() => setStep(2)} className="text-[10px] text-gold-500 uppercase font-black tracking-widest hover:underline">← Ganti Layanan</button>
                <div className="text-right">
                  <p className="text-[8px] text-zinc-500 uppercase font-black">{selectedService?.name}</p>
                  <p className="text-xs font-mono font-bold text-gold-500">Rp {Number(selectedService?.price).toLocaleString("id-ID")}</p>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Pilih Kapster / Therapist</label>
                <div className="grid grid-cols-2 gap-2 max-h-[200px] overflow-y-auto pr-2">
                  {staffList.filter(s => s.categoryId === (selectedCategory === 'barber' ? 'barber-cat' : 'reflex-cat')).map(staff => (
                    <button 
                      key={staff.id}
                      onClick={() => setSelectedStaff(staff)}
                      className={`p-3 text-left border rounded-xl transition-all ${selectedStaff?.id === staff.id ? 'bg-gold-500 border-gold-500 text-black' : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-white/5 text-zinc-600 dark:text-zinc-400'}`}
                    >
                      <p className="font-bold uppercase tracking-widest text-[10px] truncate">{staff.name}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Detail Pelanggan</label>
                <div className="space-y-3">
                  <input 
                    type="text" 
                    placeholder="Nama Pelanggan"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none focus:border-gold-500 transition-all font-bold text-xs"
                  />
                  <input 
                    type="tel" 
                    placeholder="Nomor WA (Opsional)"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 px-4 py-3 rounded-xl outline-none focus:border-gold-500 transition-all font-bold text-xs"
                  />
                </div>
              </div>

              <button 
                disabled={!selectedStaff || loading}
                onClick={handleConfirm}
                className="w-full py-5 bg-gold-600 hover:bg-gold-500 disabled:bg-zinc-500 text-black font-black uppercase tracking-[0.2em] text-xs rounded-2xl shadow-xl transition-all mt-4 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <UserPlus size={16} />}
                {loading ? "MEMPROSES..." : "KONFIRMASI WALK-IN"}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
