"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Edit2, X, Package, Ruler, DollarSign, Archive, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface Product {
  id: string;
  name: string;
  price: any; // Decimal
  stock: number;
  unit: string;
}

export default function ProductManager({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    unit: ""
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: "", price: "", stock: "", unit: "" });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      stock: product.stock.toString(),
      unit: product.unit
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = "/api/products";
      const method = editingProduct ? "PUT" : "POST";
      const body = editingProduct 
        ? { id: editingProduct.id, ...formData }
        : formData;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        setIsModalOpen(false);
        router.refresh();
        // Refresh local state or just let router.refresh handle it
        const updatedRes = await fetch("/api/products");
        const updatedData = await updatedRes.json();
        setProducts(updatedData);
      }
    } catch (err) {
      console.error("Failed to save product:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus produk ini?")) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/products?id=${id}`, {
        method: "DELETE"
      });

      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to delete product:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-gold-500 uppercase tracking-tight">Inventori Produk</h2>
          <p className="text-[10px] md:text-xs text-zinc-500 mt-1 uppercase tracking-widest font-bold">Kelola stok produk fisik dan ritel.</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-gold-600 hover:bg-gold-500 text-black px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs flex items-center gap-2 transition-all shadow-lg shadow-gold-600/20"
        >
          <Plus size={16} /> Tambah
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <motion.div 
            layout
            key={product.id} 
            className="bg-white dark:bg-zinc-900/40 p-6 rounded-2xl border border-zinc-100 dark:border-white/5 flex flex-col justify-between hover:border-gold-500/30 transition-all group"
          >
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 bg-zinc-50 dark:bg-black rounded-lg flex items-center justify-center border border-zinc-100 dark:border-white/5 text-gold-500">
                  <Package size={20} />
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => openEditModal(product)}
                    className="p-2 text-zinc-400 hover:text-gold-500 hover:bg-gold-500/10 rounded-lg transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button 
                    onClick={() => handleDelete(product.id)}
                    className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              
              <div>
                <h4 className="font-bold text-lg text-zinc-900 dark:text-white uppercase tracking-wider line-clamp-1">{product.name}</h4>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs font-mono font-bold text-gold-500 bg-gold-500/10 px-2 py-0.5 rounded">
                    Rp {Number(product.price).toLocaleString("id-ID")}
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">
                    / {product.unit}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-100 dark:border-white/5">
                <div>
                  <p className="text-[8px] text-zinc-500 uppercase font-black tracking-widest mb-1">Stok Tersedia</p>
                  <p className={`text-sm font-bold ${product.stock < 10 ? 'text-orange-500' : 'text-zinc-900 dark:text-zinc-300'}`}>
                    {product.stock} <span className="text-[10px] text-zinc-500 font-normal">{product.unit}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[8px] text-zinc-500 uppercase font-black tracking-widest mb-1">Status</p>
                  <p className={`text-[10px] font-black uppercase tracking-widest ${product.stock > 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {product.stock > 0 ? 'Ready' : 'Out of Stock'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {products.length === 0 && (
          <div className="col-span-full py-20 text-center border border-dashed border-zinc-200 dark:border-white/10 rounded-3xl">
            <Archive className="w-12 h-12 text-zinc-700 mx-auto mb-4 opacity-50" />
            <p className="text-zinc-500 font-black uppercase tracking-widest text-xs">Belum ada produk terdaftar</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-zinc-50/80 dark:bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 w-full max-w-lg overflow-hidden shadow-2xl rounded-3xl"
            >
              <div className="p-6 border-b border-zinc-100 dark:border-white/5 flex justify-between items-center bg-zinc-50 dark:bg-zinc-800/50">
                <div className="space-y-1">
                  <p className="text-[10px] text-gold-500 uppercase font-black tracking-widest">
                    {editingProduct ? "Edit Produk" : "Tambah Produk Baru"}
                  </p>
                  <h3 className="text-xl font-serif">{editingProduct ? editingProduct.name : "Form Produk"}</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 text-zinc-500 hover:text-zinc-900 dark:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] text-zinc-500 uppercase font-black tracking-widest ml-1">Nama Produk</label>
                    <div className="relative">
                      <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value.toUpperCase()})}
                        className="w-full bg-zinc-50 dark:bg-black pl-11 pr-4 py-4 rounded-xl outline-none focus:ring-2 ring-gold-500/20 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold tracking-wider placeholder:text-zinc-600"
                        placeholder="NAMA PRODUK"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] text-zinc-500 uppercase font-black tracking-widest ml-1">Harga (RP)</label>
                      <div className="relative">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input 
                          type="number" 
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: e.target.value})}
                          className="w-full bg-zinc-50 dark:bg-black pl-11 pr-4 py-4 rounded-xl outline-none focus:ring-2 ring-gold-500/20 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold tracking-wider placeholder:text-zinc-600"
                          placeholder="0"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-zinc-500 uppercase font-black tracking-widest ml-1">Stok</label>
                      <div className="relative">
                        <Archive className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input 
                          type="number" 
                          value={formData.stock}
                          onChange={(e) => setFormData({...formData, stock: e.target.value})}
                          className="w-full bg-zinc-50 dark:bg-black pl-11 pr-4 py-4 rounded-xl outline-none focus:ring-2 ring-gold-500/20 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold tracking-wider placeholder:text-zinc-600"
                          placeholder="0"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] text-zinc-500 uppercase font-black tracking-widest ml-1">Satuan</label>
                    <div className="relative">
                      <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <input 
                        type="text" 
                        value={formData.unit}
                        onChange={(e) => setFormData({...formData, unit: e.target.value.toUpperCase()})}
                        className="w-full bg-zinc-50 dark:bg-black pl-11 pr-4 py-4 rounded-xl outline-none focus:ring-2 ring-gold-500/20 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold tracking-wider placeholder:text-zinc-600"
                        placeholder="PCS, BTL, TUBE"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 px-6 border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/5 rounded-xl font-black uppercase text-[10px] tracking-widest transition-colors"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    disabled={loading}
                    className="flex-[2] bg-gold-600 hover:bg-gold-500 disabled:opacity-50 text-black py-4 px-6 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all shadow-lg shadow-gold-600/20 flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : editingProduct ? "Simpan Perubahan" : "Tambah Produk"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
