"use client";

import { useState, useEffect } from "react";
import POSLayout from "@/components/pos/POSLayout";
import { Package, Search, AlertTriangle, Loader2 } from "lucide-react";

export default function POSInventoryPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <POSLayout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-4xl font-serif text-gold-500 uppercase tracking-tighter">Stok Produk</h2>
            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em] mt-1">Cek Ketersediaan Inventaris</p>
          </div>
          
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              placeholder="Cari produk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 p-4 pl-12 rounded-2xl outline-none focus:border-gold-500 transition-all font-bold text-xs"
            />
          </div>
        </div>

        {loading ? (
          <div className="h-60 flex items-center justify-center">
            <Loader2 className="animate-spin text-gold-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(product => (
              <div key={product.id} className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/5 p-6 rounded-3xl shadow-xl hover:border-gold-500 transition-all group">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-zinc-100 dark:bg-black rounded-2xl flex items-center justify-center text-zinc-500 group-hover:text-gold-500 transition-colors">
                    <Package size={24} />
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${product.stock > 10 ? 'bg-green-500/10 text-green-500' : product.stock > 0 ? 'bg-orange-500/10 text-orange-500' : 'bg-red-500/10 text-red-500'}`}>
                    {product.stock > 10 ? 'Stok Aman' : product.stock > 0 ? 'Stok Tipis' : 'Habis'}
                  </div>
                </div>
                
                <h3 className="font-bold text-lg text-zinc-900 dark:text-white uppercase tracking-tight mb-1">{product.name}</h3>
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-4">Unit: {product.unit}</p>
                
                <div className="flex items-end justify-between border-t border-zinc-100 dark:border-white/5 pt-4">
                  <div>
                    <p className="text-[8px] text-zinc-400 font-black uppercase tracking-widest mb-1">Jumlah Stok</p>
                    <p className="text-3xl font-mono font-bold text-zinc-900 dark:text-white">{product.stock}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[8px] text-zinc-400 font-black uppercase tracking-widest mb-1">Harga Jual</p>
                    <p className="text-lg font-mono font-bold text-gold-500">Rp {Number(product.price).toLocaleString()}</p>
                  </div>
                </div>

                {product.stock <= 5 && product.stock > 0 && (
                  <div className="mt-4 flex items-center gap-2 text-orange-500 bg-orange-500/5 p-3 rounded-xl border border-orange-500/10">
                    <AlertTriangle size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Segera Restock!</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </POSLayout>
  );
}
