import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Scissors, Plus, Trash2 } from "lucide-react";

export default async function AdminServicesPage() {
  const categories = await prisma.category.findMany({
    include: {
      services: true,
    },
  });

  async function addService(formData: FormData) {
    "use server";
    const name = formData.get("name") as string;
    const price = formData.get("price") as string;
    const duration = formData.get("duration") as string;
    const categoryId = formData.get("categoryId") as string;

    if (!name || !price || !duration || !categoryId) return;

    await prisma.service.create({
      data: {
        name,
        price: parseInt(price, 10),
        duration: parseInt(duration, 10),
        categoryId,
      },
    });
    revalidatePath("/admin/services");
  }

  async function deleteService(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    if (!id) return;
    await prisma.service.delete({ where: { id } });
    revalidatePath("/admin/services");
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300 px-4 md:px-0">
      <div className="pt-2">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gold-500 uppercase tracking-tight">Layanan & Harga</h2>
        <p className="text-[10px] md:text-xs text-zinc-500 mt-1 uppercase tracking-widest font-bold">Kelola daftar layanan Barbershop dan Refleksi.</p>
      </div>

      {/* Add New Service Form */}
      <div className="bg-white dark:bg-zinc-900/50 p-6 md:p-8 rounded-2xl border border-zinc-100 dark:border-white/5 backdrop-blur-sm max-w-4xl">
        <h3 className="text-xs md:text-sm font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2 uppercase tracking-widest">
          <Plus className="w-4 h-4 text-gold-500" /> Tambah Layanan
        </h3>
        <form action={addService} className="flex flex-col gap-4 md:gap-6 text-xs md:text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <input 
              type="text" 
              name="name" 
              placeholder="NAMA LAYANAN" 
              className="bg-zinc-50 dark:bg-black px-4 py-3 md:py-4 rounded-xl outline-none focus:border-gold-500 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-600 font-bold uppercase tracking-wider"
              required
            />
            <select 
              name="categoryId" 
              className="bg-zinc-50 dark:bg-black px-4 py-3 md:py-4 rounded-xl outline-none focus:border-gold-500 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white uppercase tracking-wider font-bold"
              required
            >
              <option value="">PILIH KATEGORI...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            <input 
              type="number" 
              name="price" 
              placeholder="HARGA (RP)" 
              className="bg-zinc-50 dark:bg-black px-4 py-3 rounded-xl outline-none focus:border-gold-500 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-600 font-bold tracking-wider"
              required
            />
            <input 
              type="number" 
              name="duration" 
              placeholder="DURASI (MENIT)" 
              className="bg-zinc-50 dark:bg-black px-4 py-3 md:py-4 rounded-xl outline-none focus:border-gold-500 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-600 font-bold tracking-wider"
              required
            />
          </div>
          <button 
            type="submit" 
            className="mt-2 bg-gold-500 hover:bg-gold-400 text-black font-black uppercase tracking-[0.2em] py-4 rounded-xl transition-all shadow-[0_5px_20px_rgba(212,175,55,0.2)]"
          >
            SIMPAN LAYANAN
          </button>
        </form>
      </div>

      {/* List Services by Category */}
      <div className="space-y-10">
        {categories.map((category) => (
          <div key={category.id} className="space-y-6">
            <h3 className="font-serif font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-200 dark:border-white/10 pb-3 uppercase tracking-wider md:text-lg">
              <Scissors className="w-5 h-5 text-gold-500" />
              {category.name}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {category.services.map((service) => (
                <div key={service.id} className="bg-white dark:bg-zinc-50 dark:bg-zinc-900/40 p-4 rounded-xl border border-zinc-100 dark:border-white/5 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-white uppercase tracking-wider">{service.name}</h4>
                    <p className="text-[10px] text-zinc-500 mt-1 uppercase font-bold tracking-widest">
                      Rp {Number(service.price).toLocaleString("id-ID")} <span className="text-zinc-900 dark:text-white/20 px-1">•</span> {service.duration} MNT
                    </p>
                  </div>
                  <form action={deleteService}>
                    <input type="hidden" name="id" value={service.id} />
                    <button type="submit" className="p-3 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors" title="Hapus">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              ))}
              {category.services.length === 0 && (
                <p className="text-xs text-zinc-600 italic uppercase tracking-widest font-bold">Belum ada layanan.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
