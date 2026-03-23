import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { UserCog, Plus, Trash2, Power } from "lucide-react";

export default async function AdminStaffPage() {
  const staff = await prisma.staff.findMany({
    include: { category: true },
    orderBy: { active: "desc" },
  });

  const categories = await prisma.category.findMany();

  async function addStaff(formData: FormData) {
    "use server";
    const name = formData.get("name") as string;
    const role = formData.get("role") as string;
    const categoryId = formData.get("categoryId") as string;
    if (!name || !role || !categoryId) return;

    await prisma.staff.create({
      data: { name, role, categoryId, active: true },
    });
    revalidatePath("/admin/staff");
  }

  async function toggleStaffStatus(id: string, currentStatus: boolean) {
    "use server";
    await prisma.staff.update({
      where: { id },
      data: { active: !currentStatus },
    });
    revalidatePath("/admin/staff");
  }

  async function deleteStaff(id: string) {
    "use server";
    await prisma.staff.delete({ where: { id } });
    revalidatePath("/admin/staff");
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300 px-4 md:px-0">
      <div className="pt-2">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gold-500 uppercase tracking-tight">Manajemen Karyawan</h2>
        <p className="text-[10px] md:text-xs text-zinc-500 mt-1 uppercase tracking-widest font-bold">Tambah, nonaktifkan, atau hapus staf.</p>
      </div>

      <div className="bg-white dark:bg-zinc-900/50 p-6 md:p-8 rounded-2xl border border-zinc-100 dark:border-white/5 backdrop-blur-sm max-w-4xl">
        <h3 className="text-xs md:text-sm font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2 uppercase tracking-widest">
          <Plus className="w-4 h-4 text-gold-500" /> Tambah Staf Baru
        </h3>
        <form action={addStaff} className="flex flex-col gap-4 md:gap-6 text-xs md:text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <input 
              type="text" 
              name="name" 
              placeholder="NAMA STAF" 
              className="bg-zinc-50 dark:bg-black px-4 py-3 md:py-4 rounded-xl outline-none focus:border-gold-500 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-600 font-bold uppercase tracking-wider"
              required
            />
            <input 
              type="text" 
              name="role" 
              placeholder="POSISI (BARBER/TERAPIS)" 
              className="bg-zinc-50 dark:bg-black px-4 py-3 md:py-4 rounded-xl outline-none focus:border-gold-500 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-600 font-bold uppercase tracking-wider"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <select 
              name="categoryId" 
              className="bg-zinc-50 dark:bg-black px-4 py-3 md:py-4 rounded-xl outline-none focus:border-gold-500 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white uppercase tracking-wider font-bold"
              required
            >
              <option value="">PENEMPATAN...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <button 
            type="submit" 
            className="mt-2 text-sm md:text-base border border-gold-400 w-full md:w-auto self-start px-8 bg-gold-500 hover:bg-gold-400 text-black font-black uppercase tracking-[0.2em] py-4 rounded-xl transition-all shadow-[0_5px_20px_rgba(212,175,55,0.2)]"
          >
            SIMPAN STAF
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map((s) => (
          <div key={s.id} className={`bg-white dark:bg-zinc-50 dark:bg-zinc-900/40 p-5 rounded-xl border flex items-center justify-between ${!s.active ? 'opacity-50 border-zinc-100 dark:border-white/5 border-dashed' : 'border-zinc-200 dark:border-white/10'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${s.active ? 'bg-gold-500/10 text-gold-500' : 'bg-zinc-100 dark:bg-white/5 text-zinc-500'}`}>
                <UserCog className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
                  {s.name}
                  {!s.active && <span className="text-[9px] border border-zinc-600 text-zinc-500 dark:text-zinc-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Nonaktif</span>}
                </h4>
                <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest font-bold">
                  {s.role} <span className="text-zinc-900 dark:text-white/20 px-1">•</span> {s.category.name}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <form action={toggleStaffStatus.bind(null, s.id, s.active)}>
                <button type="submit" className={`p-3 rounded-xl transition-colors ${s.active ? 'text-zinc-500 dark:text-zinc-400 hover:text-amber-500 hover:bg-amber-500/10' : 'text-zinc-500 hover:text-emerald-500 hover:bg-emerald-500/10'}`} title={s.active ? "Nonaktifkan" : "Aktifkan"}>
                  <Power className="w-4 h-4" />
                </button>
              </form>
              <form action={deleteStaff.bind(null, s.id)}>
                <button type="submit" className="p-3 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors" title="Hapus Permanen">
                  <Trash2 className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
