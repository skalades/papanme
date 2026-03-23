"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Users, 
  Search, 
  Plus, 
  ShoppingCart, 
  Clock, 
  ChevronRight, 
  X, 
  Trash2, 
  Scissors, 
  Package, 
  ArrowRight,
  Wallet,
  ArrowLeft,
  UserPlus,
  Flower2,
  CheckCircle2,
  Loader2,
  Receipt,
  Printer,
  CreditCard,
  Banknote,
  QrCode
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import POSLayout from "@/components/pos/POSLayout";
import WalkInModal from "@/components/pos/WalkInModal";
import ThermalReceipt from "@/components/pos/ThermalReceipt";
import { format } from "date-fns";
import { id } from "date-fns/locale";

// --- Types ---

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  unit: string;
}

interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
}

interface Booking {
  id: string;
  customer: {
    id: string;
    name: string;
    loyaltyPoints?: {
      points: number;
    };
  };
  service: Service;
  staff?: {
    name: string;
  };
  status: string;
  totalAmount: number;
  date: string;
  startTime: string;
}

// --- Main Component ---
import { Suspense } from "react";

function POSQueueContent() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  
  // Cart State (Specific to the selected booking)
  const [cart, setCart] = useState<{item: Product | Service, type: 'PRODUCT' | 'SERVICE', quantity: number}[]>([]);
  
  // UI States
  const [isWalkInOpen, setIsWalkInOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');

  const [isProductListOpen, setIsProductListOpen] = useState(false);
  const [isServiceListOpen, setIsServiceListOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"CHECKIN" | "ANTRIAN" | "EKSEKUSI" | "PEMBAYARAN">(
    tabParam === "PAYMENT" ? "PEMBAYARAN" : 
    tabParam === "EKSEKUSI" ? "EKSEKUSI" :
    tabParam === "CHECKIN" ? "CHECKIN" : "ANTRIAN"
  );
  const [lastTransaction, setLastTransaction] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Checkout Form State
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "QRIS" | "TRANSFER">("CASH");
  const [receivedAmount, setReceivedAmount] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [loyaltyPointsUsed, setLoyaltyPointsUsed] = useState<number>(0);
  const [processing, setProcessing] = useState(false);

  // Settings for calculation
  const [taxRate, setTaxRate] = useState(0);
  const [serviceRate, setServiceRate] = useState(0);

  useEffect(() => {
    fetchData();
    fetchSettings();
  }, []);

  useEffect(() => {
    if (tabParam === "PAYMENT") setActiveTab("PEMBAYARAN");
    else if (tabParam === "EKSEKUSI") setActiveTab("EKSEKUSI");
    else if (tabParam === "ANTRIAN") setActiveTab("ANTRIAN");
    else if (tabParam === "CHECKIN") setActiveTab("CHECKIN");
  }, [tabParam]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bookingsRes, productsRes, staffRes, servicesRes] = await Promise.all([
        fetch("/api/pos/queue"),
        fetch("/api/products"),
        fetch("/api/pos/staff"),
        fetch("/api/services")
      ]);
      
      if (bookingsRes.ok) {
        const data = await bookingsRes.json();
        setBookings(data);
      }
      if (productsRes.ok) setProducts(await productsRes.json());
      if (staffRes.ok) setStaff(await staffRes.json());
      if (servicesRes.ok) setAllServices(await servicesRes.json());
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (bookingId: string, status: string) => {
    try {
      const res = await fetch("/api/pos/queue", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, status })
      });
      if (res.ok) {
        fetchData();
        setSelectedBooking(null);
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const handleTabChange = (tab: "CHECKIN" | "ANTRIAN" | "EKSEKUSI" | "PEMBAYARAN") => {
    setActiveTab(tab);
    setSelectedBooking(null);
    router.replace(`/pos/queue?tab=${tab === "PEMBAYARAN" ? "PAYMENT" : tab}`);
  };

  const startDirectSale = () => {
    const tempBooking: any = {
      id: "DIRECT_" + Date.now(),
      customer: { name: "Direct Customer" },
      service: { id: "", name: "No Service", price: 0 },
      status: "DIRECT",
      totalAmount: 0,
      date: new Date().toISOString(),
      startTime: format(new Date(), "HH:mm")
    };
    setSelectedBooking(tempBooking);
    setCart([]);
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        const tax = data.find((s: any) => s.key === "tax_rate")?.value || "0";
        const service = data.find((s: any) => s.key === "service_charge_rate")?.value || "0";
        setTaxRate(Number(tax) / 100);
        setServiceRate(Number(service) / 100);
      }
    } catch (err) {}
  };

  // --- Calculations ---

  const subtotal = selectedBooking 
    ? Number(selectedBooking.totalAmount) + cart.reduce((sum, item) => sum + (item.item.price * item.quantity), 0)
    : 0;
  const taxAmount = Math.round(subtotal * taxRate);
  const serviceCharge = Math.round(subtotal * serviceRate);
  const totalBeforeDiscounts = subtotal + taxAmount + serviceCharge;
  const grandTotal = Math.max(0, totalBeforeDiscounts - discountAmount - loyaltyPointsUsed);
  const changeAmount = Math.max(0, receivedAmount - grandTotal);

  // --- Handlers ---

  const handleAddToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.item.id === product.id && i.type === 'PRODUCT');
      if (existing) {
        return prev.map(i => (i.item.id === product.id && i.type === 'PRODUCT') ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { item: product, type: 'PRODUCT', quantity: 1 }];
    });
  };

  const handleAddService = (service: Service) => {
    setCart(prev => {
      // In this POS, we might allow multiple of the same service or just one
      const existing = prev.find(i => i.item.id === service.id && i.type === 'SERVICE');
      if (existing) {
        return prev.map(i => (i.item.id === service.id && i.type === 'SERVICE') ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { item: service, type: 'SERVICE', quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (itemId: string, type: 'PRODUCT' | 'SERVICE') => {
    setCart(prev => prev.filter(i => !(i.item.id === itemId && i.type === type)));
  };

  const handleWalkInConfirm = async (data: any) => {
    try {
      setProcessing(true);
      const res = await fetch("/api/pos/walk-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        const newBooking = await res.json();
        setBookings(prev => [newBooking, ...prev]);
        setSelectedBooking(newBooking);
        setIsWalkInOpen(false);
      } else {
        const err = await res.json();
        alert(err.error || "Gagal memproses walk-in");
      }
    } catch (err) {
      alert("Terjadi kesalahan koneksi");
    } finally {
      setProcessing(false);
    }
  };

  const handleCheckout = async () => {
    if (!selectedBooking) return;
    if (paymentMethod === "CASH" && receivedAmount < grandTotal) {
      alert("Pembayaran kurang!");
      return;
    }

    try {
      setProcessing(true);
      const items = cart.map(i => ({
        productId: i.type === 'PRODUCT' ? i.item.id : null,
        serviceId: i.type === 'SERVICE' ? i.item.id : null,
        quantity: i.quantity,
        price: Number(i.item.price)
      }));
      
      // Add the initial booking service if it exists and isn't a direct sale placeholder
      if (selectedBooking.service.id) {
        items.push({
          productId: null,
          serviceId: selectedBooking.service.id,
          quantity: 1,
          price: Number(selectedBooking.service.price)
        } as any);
      }

      const payload = {
        bookingId: selectedBooking.id,
        paymentMethod,
        items,
        discountAmount,
        loyaltyPointsUsed,
        receivedAmount,
        changeAmount,
        cashAmount: paymentMethod === "CASH" ? grandTotal : 0,
        qrisAmount: paymentMethod === "QRIS" ? grandTotal : 0,
        transferAmount: paymentMethod === "TRANSFER" ? grandTotal : 0
      };

      const res = await fetch("/api/pos/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const result = await res.json();
        setLastTransaction(result);
        setIsCheckoutOpen(false);
        setIsSuccessOpen(true);
        // Clean up
        setBookings(prev => prev.filter(b => b.id !== selectedBooking.id));
        setSelectedBooking(null);
        setCart([]);
        setReceivedAmount(0);
        setDiscountAmount(0);
      } else {
        const err = await res.json();
        alert(err.error || "Gagal memproses checkout");
      }
    } catch (err) {
      alert("Kesalahan koneksi");
    } finally {
      setProcessing(false);
    }
  };

  // --- Render Helpers ---

  if (loading) return (
    <POSLayout>
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gold-500 animate-spin" />
      </div>
    </POSLayout>
  );
}

  return (
    <POSLayout>
      <div className="flex h-[calc(100vh-80px)] overflow-hidden gap-6 p-6">
        
        {/* LEFT: Queue List */}
        <div className="w-1/3 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex bg-zinc-100 dark:bg-zinc-900/50 p-1 rounded-xl border border-zinc-200 dark:border-white/5 overflow-x-auto scrollbar-hide">
              <button 
                onClick={() => handleTabChange("CHECKIN")}
                className={`px-3 py-2 text-[8px] font-black uppercase tracking-widest rounded-lg transition-all whitespace-nowrap ${activeTab === 'CHECKIN' ? 'bg-gold-500 text-black shadow-lg' : 'text-zinc-500'}`}
              >
                Reservasi
              </button>
              <button 
                onClick={() => handleTabChange("ANTRIAN")}
                className={`px-3 py-2 text-[8px] font-black uppercase tracking-widest rounded-lg transition-all whitespace-nowrap ${activeTab === 'ANTRIAN' ? 'bg-gold-500 text-black shadow-lg' : 'text-zinc-500'}`}
              >
                Antrian
              </button>
              <button 
                onClick={() => handleTabChange("EKSEKUSI")}
                className={`px-3 py-2 text-[8px] font-black uppercase tracking-widest rounded-lg transition-all whitespace-nowrap ${activeTab === 'EKSEKUSI' ? 'bg-gold-500 text-black shadow-lg' : 'text-zinc-500'}`}
              >
                Eksekusi
              </button>
              <button 
                onClick={() => handleTabChange("PEMBAYARAN")}
                className={`px-3 py-2 text-[8px] font-black uppercase tracking-widest rounded-lg transition-all whitespace-nowrap ${activeTab === 'PEMBAYARAN' ? 'bg-gold-500 text-black shadow-lg' : 'text-zinc-500'}`}
              >
                Kasir
              </button>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={startDirectSale}
                className="p-2 bg-zinc-800 text-gold-500 rounded-xl hover:bg-zinc-700 transition-all"
                title="Jual Produk Saja"
              >
                <Package size={18} />
              </button>
              <button 
                onClick={() => setIsWalkInOpen(true)}
                className="px-4 py-2 bg-gold-600 text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-gold-500 transition-all flex items-center gap-2 shadow-lg"
              >
                <Plus size={14} /> Walk-in
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              placeholder="Cari pelanggan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 p-4 pl-12 rounded-2xl outline-none focus:border-gold-500 transition-all font-bold text-xs"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
            {bookings
              .filter(b => b.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()))
              .filter(b => {
                if (activeTab === 'CHECKIN') return b.status === 'PENDING';
                if (activeTab === 'ANTRIAN') return b.status === 'CONFIRMED';
                if (activeTab === 'EKSEKUSI') return b.status === 'SERVING';
                if (activeTab === 'PEMBAYARAN') return b.status === 'FINISHED';
                return false;
              }).length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-zinc-500 bg-zinc-50 dark:bg-zinc-900/40 rounded-3xl border border-dashed border-zinc-200 dark:border-white/5">
                <Clock className="mb-2 opacity-20" size={32} />
                <p className="text-[10px] font-black uppercase tracking-widest">Tidak ada data</p>
              </div>
            ) : (
              bookings
                .filter(b => b.customer?.name?.toLowerCase().includes(searchQuery.toLowerCase()))
                .filter(b => {
                  if (activeTab === 'CHECKIN') return b.status === 'PENDING';
                  if (activeTab === 'ANTRIAN') return b.status === 'CONFIRMED';
                  if (activeTab === 'EKSEKUSI') return b.status === 'SERVING';
                  if (activeTab === 'PEMBAYARAN') return b.status === 'FINISHED';
                  return false;
                })
                .map(booking => (
                <button
                  key={booking.id}
                  onClick={() => setSelectedBooking(booking)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center gap-4 group relative overflow-hidden ${selectedBooking?.id === booking.id ? 'bg-gold-500 border-gold-500 text-black' : 'bg-white dark:bg-zinc-900/50 border-zinc-100 dark:border-white/5 hover:border-gold-500'}`}
                >
                  {/* Appointment Priority Marker */}
                  {booking.id.length > 20 && !booking.id.startsWith("DIRECT_") && (
                    <div className="absolute top-0 right-0 p-1 px-2 bg-black text-gold-500 text-[6px] font-black uppercase tracking-wider rounded-bl-lg">
                      Booking
                    </div>
                  )}
                  
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg ${selectedBooking?.id === booking.id ? 'bg-black text-gold-500' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'}`}>
                    {booking.customer.name[0]}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold uppercase tracking-widest text-[10px] truncate">{booking.customer?.name || "Unknown"}</h4>
                    <p className={`text-[10px] font-medium ${selectedBooking?.id === booking.id ? 'text-black/60' : 'text-zinc-500'}`}>
                      {booking.service?.name} • {booking.startTime}
                    </p>
                  </div>
                  <ChevronRight size={16} className={selectedBooking?.id === booking.id ? "text-black" : "text-zinc-500 group-hover:translate-x-1 transition-transform"} />
                </button>
              ))
            )}
          </div>
        </div>

        {/* RIGHT: Transaction Detail */}
        <div className="flex-1 flex flex-col bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-white/10 overflow-hidden shadow-2xl">
          {selectedBooking ? (
            /* --- DETAILED VIEWS BASED ON STATUS --- */
            selectedBooking.status === 'PENDING' ? (
              /* --- STAGE 1: RESERVASI (Check-in) --- */
              <div className="flex-1 flex flex-col p-12 items-center justify-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="w-32 h-32 bg-zinc-800 rounded-[3rem] flex items-center justify-center text-gold-500 text-4xl font-serif shadow-2xl rotate-3">
                  {selectedBooking.customer.name[0]}
                </div>
                <div className="space-y-2">
                  <h2 className="text-4xl font-serif text-zinc-900 dark:text-white">{selectedBooking.customer.name}</h2>
                  <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em]">Reservasi Terjadwal • {selectedBooking.startTime}</p>
                </div>
                <div className="w-full max-w-sm bg-zinc-50 dark:bg-white/5 p-8 rounded-[2rem] border border-dashed border-zinc-200 dark:border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs text-zinc-500 uppercase font-black">Layanan:</span>
                    <span className="font-bold text-sm">{selectedBooking.service.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500 uppercase font-black">Kapster:</span>
                    <span className="font-bold text-sm">{selectedBooking.staff?.name || 'Siapa Saja'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleStatusChange(selectedBooking.id, 'CONFIRMED')}
                  className="group relative h-20 px-16 bg-gold-600 text-black font-black uppercase tracking-[0.3em] rounded-3xl overflow-hidden hover:scale-105 transition-all shadow-2xl"
                >
                  Confirm Check-in
                </button>
                <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-widest leading-loose max-w-xs">
                  Klik untuk konfirmasi bahwa pelanggan telah sampai di outlet dan siap masuk antrian.
                </p>
              </div>
            ) : selectedBooking.status === 'CONFIRMED' ? (
              /* --- STAGE 2: ANTRIAN (Waiting Area) --- */
              <div className="flex-1 flex flex-col p-12 items-center justify-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="w-32 h-32 bg-gold-500 rounded-[3rem] flex items-center justify-center text-black text-4xl font-serif shadow-2xl shadow-gold-500/20 rotate-3 animate-bounce-slow">
                  {selectedBooking.customer.name[0]}
                </div>
                <div className="space-y-2">
                  <h2 className="text-4xl font-serif text-zinc-900 dark:text-white">{selectedBooking.customer.name}</h2>
                  <div className="flex items-center justify-center gap-3">
                    <span className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-[10px] font-black uppercase tracking-widest">
                      Sudah Check-in
                    </span>
                    <span className="px-3 py-1 bg-gold-500/10 text-gold-500 rounded-full text-[10px] font-black uppercase tracking-widest">
                      {selectedBooking.service.name}
                    </span>
                  </div>
                </div>

                <div className="w-full max-w-sm bg-zinc-50 dark:bg-white/5 p-8 rounded-[2rem] border border-dashed border-zinc-200 dark:border-white/10">
                  <p className="text-[10px] text-zinc-400 font-black uppercase tracking-[0.4em] mb-4">Estimasi Tunggu</p>
                  <div className="text-3xl font-serif text-gold-500 mb-2">~15 Menit</div>
                  <p className="text-[8px] text-zinc-500 uppercase tracking-widest">Berdasarkan kapasitas saat ini</p>
                </div>

                <button 
                  onClick={() => handleStatusChange(selectedBooking.id, 'SERVING')}
                  className="group relative h-20 px-16 bg-zinc-900 dark:bg-gold-500 text-gold-500 dark:text-black font-black uppercase tracking-[0.3em] rounded-3xl overflow-hidden hover:scale-105 transition-all shadow-2xl"
                >
                  <div className="relative z-10 flex items-center gap-4">
                    Panggil Pelanggan
                    <Scissors className="group-hover:rotate-12 transition-transform" />
                  </div>
                </button>
                <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-widest">Klik untuk memulai proses pengerjaan rambut</p>
              </div>
            ) : selectedBooking.status === 'SERVING' ? (
              /* --- STAGE 3: EKSEKUSI (Being Served) --- */
              <div className="flex-1 flex flex-col p-12 items-center justify-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="relative">
                  <div className="w-32 h-32 bg-zinc-900 border-4 border-gold-500 rounded-[3rem] flex items-center justify-center text-gold-500 text-4xl font-serif shadow-2xl rotate-3">
                    {selectedBooking.customer.name[0]}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white border-4 border-white dark:border-zinc-900 animate-pulse">
                    <Scissors size={20} />
                  </div>
                </div>
                <div className="space-y-2">
                  <h2 className="text-4xl font-serif text-zinc-900 dark:text-white uppercase tracking-tighter">{selectedBooking.customer.name}</h2>
                  <p className="text-[10px] text-green-500 font-black uppercase tracking-[0.4em]">Sedang Dalam Pengerjaan...</p>
                </div>
                <div className="w-full max-w-sm bg-zinc-50 dark:bg-white/5 p-8 rounded-[2rem] border border-zinc-200 dark:border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-zinc-400 uppercase font-black">Layanan:</span>
                    <span className="font-bold text-xs uppercase">{selectedBooking.service.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 uppercase font-black">Kapster:</span>
                    <span className="font-bold text-xs uppercase">{selectedBooking.staff?.name || '-'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleStatusChange(selectedBooking.id, 'FINISHED')}
                  className="group relative h-20 px-16 bg-zinc-900 dark:text-white font-black uppercase tracking-[0.3em] rounded-3xl overflow-hidden hover:scale-105 transition-all shadow-2xl border border-white/10"
                >
                  Selesaikan Layanan
                </button>
              </div>
            ) : (
              /* --- STAGE 4: PEMBAYARAN (Checkout) --- */
              <>
                {/* Receipt Header */}
                <div className="p-8 border-b border-zinc-100 dark:border-white/5 flex justify-between items-start bg-zinc-50/50 dark:bg-white/5">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-3xl font-serif text-zinc-900 dark:text-white uppercase tracking-tighter">{selectedBooking.customer.name}</h2>
                      <div className="px-2 py-0.5 bg-green-500 text-white text-[8px] font-black uppercase rounded-md tracking-widest">Ready to Pay</div>
                    </div>
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em]">Checkout Terminal • ID: {selectedBooking.id.slice(-6)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-zinc-400 font-black uppercase tracking-widest mb-1">Total Sementara</p>
                    <p className="text-2xl font-mono font-bold text-gold-500">Rp {totalBeforeDiscounts.toLocaleString("id-ID")}</p>
                  </div>
                </div>

                {/* Items List (Receipt Style) */}
                <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-white dark:bg-zinc-950/20">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400">Rincian Transaksi</h3>
                    <div className="flex gap-3">
                      <button onClick={() => setIsServiceListOpen(true)} className="p-2 bg-gold-500/10 text-gold-500 rounded-xl hover:bg-gold-500 hover:text-black transition-all"><Scissors size={16} /></button>
                      <button onClick={() => setIsProductListOpen(true)} className="p-2 bg-gold-500/10 text-gold-500 rounded-xl hover:bg-gold-500 hover:text-black transition-all"><Package size={16} /></button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-4 py-4 border-b border-zinc-100 dark:border-white/5">
                      <div className="w-10 h-10 bg-zinc-100 dark:bg-white/5 text-zinc-400 rounded-xl flex items-center justify-center font-bold text-xs">01</div>
                      <div className="flex-1">
                        <p className="font-bold text-xs uppercase tracking-widest">{selectedBooking.service.name}</p>
                        <p className="text-[10px] text-zinc-500 uppercase">Primary Service</p>
                      </div>
                      <p className="font-mono font-bold">Rp {Number(selectedBooking.service.price).toLocaleString("id-ID")}</p>
                    </div>

                    {cart.map((item, idx) => (
                      <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={`${item.type}-${item.item.id}`} className="flex items-center gap-4 py-4 border-b border-zinc-100 dark:border-white/5 group">
                        <div className="w-10 h-10 bg-zinc-100 dark:bg-white/5 text-zinc-400 rounded-xl flex items-center justify-center font-bold text-xs">{idx + 2 < 10 ? `0${idx+2}` : idx+2}</div>
                        <div className="flex-1">
                          <p className="font-bold text-xs uppercase tracking-widest">{item.item.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-[10px] text-zinc-500 uppercase">Qty: {item.quantity}</p>
                            <div className="flex items-center gap-1">
                              <button onClick={() => { if (item.quantity > 1) setCart(prev => prev.map(i => (i.item.id === item.item.id && i.type === item.type) ? { ...i, quantity: i.quantity - 1 } : i)); else handleRemoveFromCart(item.item.id, item.type); }} className="w-4 h-4 flex items-center justify-center bg-zinc-100 rounded hover:bg-gold-500">-</button>
                              <button onClick={() => { if (item.type === 'SERVICE' || item.quantity < (item.item as Product).stock) setCart(prev => prev.map(i => (i.item.id === item.item.id && i.type === item.type) ? { ...i, quantity: i.quantity + 1 } : i)); }} className="w-4 h-4 flex items-center justify-center bg-zinc-100 rounded hover:bg-gold-500">+</button>
                            </div>
                          </div>
                        </div>
                        <div className="text-right flex items-center gap-4">
                          <p className="font-mono font-bold">Rp {(item.item.price * item.quantity).toLocaleString("id-ID")}</p>
                          <button onClick={() => handleRemoveFromCart(item.item.id, item.type)} className="text-zinc-400 hover:text-red-500"><Trash2 size={14} /></button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="p-8 bg-zinc-900 border-t border-white/5 text-white">
                  <div className="flex justify-between mb-6">
                    <div className="space-y-1">
                      <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Rincian Akhir</p>
                      <div className="flex gap-4 text-[10px] font-bold">
                        <span>Subtotal: Rp {subtotal.toLocaleString("id-ID")}</span>
                        <span>Tax: Rp {taxAmount.toLocaleString("id-ID")}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gold-500 font-black uppercase tracking-widest mb-1">Grand Total</p>
                      <p className="text-4xl font-mono font-bold">Rp {totalBeforeDiscounts.toLocaleString("id-ID")}</p>
                    </div>
                  </div>
                  <button onClick={() => setIsCheckoutOpen(true)} className="w-full h-20 bg-gold-500 text-black font-black uppercase tracking-[0.4em] rounded-3xl hover:bg-gold-400 transition-all flex items-center justify-center gap-4 text-sm shadow-2xl shadow-gold-500/20">
                    BAYAR SEKARANG
                    <Wallet size={20} />
                  </button>
                </div>
              </>
            )
          ) : (
            /* --- EMPTY STATES (Unique per Tab) --- */
            <div className="flex-1 flex flex-col p-12">
              {activeTab === 'CHECKIN' ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
                  <div className="w-24 h-24 bg-zinc-50 dark:bg-zinc-800 text-zinc-300 dark:text-zinc-700 rounded-[2rem] flex items-center justify-center mb-8">
                    <Users size={40} />
                  </div>
                  <h3 className="text-3xl font-serif text-zinc-900 dark:text-zinc-400 mb-4 tracking-tight">Today's Bookings</h3>
                  <p className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-500 opacity-60 max-w-sm leading-loose">
                    Daftar reservasi hari ini yang belum melakukan check-in di outlet.
                  </p>
                </div>
              ) : activeTab === 'ANTRIAN' ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
                  <div className="w-24 h-24 bg-zinc-50 dark:bg-zinc-800 text-zinc-300 dark:text-zinc-700 rounded-[2rem] flex items-center justify-center mb-8">
                    <Clock size={40} />
                  </div>
                  <h3 className="text-3xl font-serif text-zinc-900 dark:text-zinc-400 mb-4 tracking-tight">Menunggu Antrian</h3>
                  <p className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-500 opacity-60 max-w-sm leading-loose">
                    Pelanggan yang sudah berada di outlet dan sedang menunggu giliran untuk dilayani.
                  </p>
                </div>
              ) : activeTab === 'EKSEKUSI' ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
                  <div className="w-24 h-24 bg-zinc-50 dark:bg-zinc-800 text-zinc-300 dark:text-zinc-700 rounded-[2rem] flex items-center justify-center mb-8">
                    <Scissors size={40} />
                  </div>
                  <h3 className="text-3xl font-serif text-zinc-900 dark:text-zinc-400 mb-4 tracking-tight">Sedang Dilayani</h3>
                  <p className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-500 opacity-60 max-w-sm leading-loose">
                    Daftar kursi yang sedang terisi dan dalam proses pengerjaan oleh kapster.
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
                  <div className="w-24 h-24 bg-zinc-50 dark:bg-zinc-800 text-zinc-300 dark:text-zinc-700 rounded-[2rem] flex items-center justify-center mb-8">
                    <Wallet size={40} />
                  </div>
                  <h3 className="text-2xl font-serif text-zinc-900 dark:text-zinc-400 mb-4 tracking-tight">Menunggu Pembayaran</h3>
                  <p className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-500 opacity-60 max-w-sm leading-loose">
                    Selesaikan transaksi untuk pelanggan yang telah tuntas mendapatkan pelayanan.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* WALK-IN MODAL */}
      <WalkInModal 
        isOpen={isWalkInOpen} 
        onClose={() => setIsWalkInOpen(false)} 
        onConfirm={handleWalkInConfirm}
        staffList={staff}
        loading={processing}
      />

      {/* PRODUCT LIST DRAWER */}
      <AnimatePresence>
        {isProductListOpen && (
          <div className="fixed inset-0 z-[100]">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProductListOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-zinc-900 shadow-2xl border-l border-white/5 p-8 flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-serif text-gold-500">Pilih Produk</h3>
                <button onClick={() => setIsProductListOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-full"><X /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {products.map(p => (
                  <button 
                    key={p.id}
                    disabled={p.stock <= 0}
                    onClick={() => { handleAddToCart(p); setIsProductListOpen(false); }}
                    className="w-full text-left p-5 bg-zinc-50 dark:bg-black/50 border border-zinc-100 dark:border-white/5 rounded-2xl hover:border-gold-500 transition-all flex justify-between items-center group disabled:opacity-50"
                  >
                    <div>
                      <p className="font-bold text-xs uppercase tracking-widest">{p.name}</p>
                      <p className="text-[10px] text-zinc-500">Stok: {p.stock} {p.unit}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-bold text-gold-500">Rp {Number(p.price).toLocaleString("id-ID")}</p>
                      {p.stock <= 0 && <span className="text-[8px] text-red-500 font-black uppercase">Habis</span>}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SERVICE LIST DRAWER */}
      <AnimatePresence>
        {isServiceListOpen && (
          <div className="fixed inset-0 z-[140]">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsServiceListOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-zinc-900 shadow-2xl border-l border-white/5 p-8 flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-serif text-gold-500">Pilih Layanan Tambahan</h3>
                <button onClick={() => setIsServiceListOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-full"><X /></button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {allServices.map(s => (
                  <button 
                    key={s.id}
                    onClick={() => { handleAddService(s); setIsServiceListOpen(false); }}
                    className="w-full text-left p-5 bg-zinc-50 dark:bg-black/50 border border-zinc-100 dark:border-white/5 rounded-2xl hover:border-gold-500 transition-all flex justify-between items-center group"
                  >
                    <div>
                      <p className="font-bold text-xs uppercase tracking-widest">{s.name}</p>
                      <p className="text-[10px] text-zinc-500">{s.duration} Menit</p>
                    </div>
                    <p className="font-mono font-bold text-gold-500">Rp {Number(s.price).toLocaleString("id-ID")}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CHECKOUT MODAL (THE BRAINS) */}
      <AnimatePresence>
        {isCheckoutOpen && selectedBooking && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md" 
              onClick={() => !processing && setIsCheckoutOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="p-8 border-b border-zinc-100 dark:border-white/5 flex justify-between items-center bg-zinc-50 dark:bg-zinc-800/50">
                <div className="space-y-1">
                  <h3 className="text-2xl font-serif">Selesaikan Pembayaran</h3>
                  <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest leading-none">Konfirmasi detail transaksi & kembalian</p>
                </div>
                <button onClick={() => setIsCheckoutOpen(false)} className="p-3 text-zinc-500 hover:text-red-500"><X /></button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 grid grid-cols-2 gap-12">
                {/* Method & Inputs */}
                <div className="space-y-8">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Metode Pembayaran</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: 'CASH', label: 'Tunai', icon: <Banknote size={16}/> },
                        { id: 'QRIS', label: 'QRIS', icon: <QrCode size={16}/> },
                        { id: 'TRANSFER', label: 'Transfer', icon: <CreditCard size={16}/> }
                      ].map(m => (
                        <button 
                          key={m.id}
                          onClick={() => setPaymentMethod(m.id as any)}
                          className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${paymentMethod === m.id ? 'bg-gold-500 border-gold-500 text-black' : 'bg-zinc-50 dark:bg-black border-zinc-200 dark:border-white/5 text-zinc-500'}`}
                        >
                          <div className={`p-2 rounded-lg ${paymentMethod === m.id ? 'bg-black text-gold-500' : 'bg-zinc-100 dark:bg-zinc-800'}`}>{m.icon}</div>
                          <span className="font-bold uppercase tracking-widest text-xs">{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'CASH' && (
                    <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-white/5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Uang Diterima (Rp)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">Rp</span>
                        <input 
                          type="number"
                          value={receivedAmount || ""}
                          placeholder="0"
                          onChange={(e) => setReceivedAmount(Number(e.target.value))}
                          className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 p-5 pl-12 rounded-2xl outline-none focus:border-gold-500 transition-all font-mono text-2xl font-bold"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[20000, 50000, 100000, totalBeforeDiscounts === grandTotal ? grandTotal : 0].filter(v => v > 0).map(val => (
                          <button 
                            key={val}
                            onClick={() => setReceivedAmount(val)}
                            className="px-3 py-2 bg-zinc-100 dark:bg-zinc-800 text-[10px] font-bold rounded-lg hover:bg-gold-500 hover:text-black transition-all"
                          >
                            +{val.toLocaleString()}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Summary & Change */}
                <div className="flex flex-col h-full">
                   <div className="flex-1 space-y-4">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-zinc-500">
                        <span>Total Belanja</span>
                        <span className="text-zinc-900 dark:text-white">Rp {totalBeforeDiscounts.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-zinc-500">
                        <span>Diskon / Poin</span>
                        <span className="text-red-500">-Rp {(discountAmount + loyaltyPointsUsed).toLocaleString()}</span>
                      </div>
                      <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-white/5">
                        <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1">Total Bayar</p>
                        <p className="text-4xl font-mono font-bold text-gold-500">Rp {grandTotal.toLocaleString()}</p>
                      </div>

                      {paymentMethod === 'CASH' && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="pt-8 mt-8 border-t border-gold-500/20"
                        >
                          <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1">Kembalian</p>
                          <p className={`text-4xl font-mono font-bold ${changeAmount > 0 ? 'text-green-500' : 'text-zinc-500 opacity-20'}`}>
                            Rp {changeAmount.toLocaleString()}
                          </p>
                        </motion.div>
                      )}
                   </div>

                   <button 
                    disabled={processing || (paymentMethod === 'CASH' && receivedAmount < grandTotal)}
                    onClick={handleCheckout}
                    className="w-full py-6 bg-gold-600 text-black font-black uppercase tracking-[0.2em] rounded-3xl hover:bg-gold-500 transition-all shadow-xl disabled:opacity-50 mt-auto"
                   >
                    {processing ? <Loader2 className="animate-spin mx-auto" /> : "KONFIRMASI PEMBAYARAN"}
                   </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SUCCESS MODAL (RECEIPT) */}
      <AnimatePresence>
        {isSuccessOpen && lastTransaction && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-8 rounded-[2rem] shadow-2xl max-h-[90vh] overflow-y-auto thermal-receipt"
            >
              <ThermalReceipt 
                businessName="PAPA & ME BARBERSHOP"
                businessAddress="Jl. Ringroad Utara, Sleman"
                businessPhone="0812-3456-7890"
                transactionId={lastTransaction.id}
                date={new Date(lastTransaction.createdAt)}
                cashierName="Kasir PapanMe"
                customerName={lastTransaction.booking.customer.name}
                items={lastTransaction.items.map((i: any) => ({
                  name: i.product?.name || i.service?.name,
                  quantity: i.quantity,
                  price: Number(i.priceAtSale)
                }))}
                subtotal={Number(lastTransaction.amount) + Number(lastTransaction.discountAmount)}
                taxAmount={Number(lastTransaction.taxAmount)}
                serviceCharge={Number(lastTransaction.serviceCharge)}
                discountAmount={Number(lastTransaction.discountAmount)}
                loyaltyPointsUsed={lastTransaction.loyaltyPointsUsed || 0}
                loyaltyPointsEarned={lastTransaction.loyaltyPointsEarned || 0}
                paymentMethod={lastTransaction.paymentMethod}
                receivedAmount={Number(lastTransaction.receivedAmount)}
                changeAmount={Number(lastTransaction.changeAmount)}
                total={Number(lastTransaction.amount)}
              />
              
              <div className="mt-8 flex gap-4 no-print">
                <button 
                  onClick={() => window.print()}
                  className="flex-1 py-4 bg-zinc-900 text-white font-bold rounded-2xl flex items-center justify-center gap-2"
                >
                  <Printer size={18} /> CETAK ULANG
                </button>
                <button 
                  onClick={() => setIsSuccessOpen(false)}
                  className="flex-1 py-4 bg-gold-500 text-black font-bold rounded-2xl"
                >
                  SELESAI
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </POSLayout>
  );
}

export default function POSQueuePage() {
  return (
    <Suspense fallback={
      <POSLayout>
        <div className="h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </POSLayout>
    }>
      <POSQueueContent />
    </Suspense>
  );
}