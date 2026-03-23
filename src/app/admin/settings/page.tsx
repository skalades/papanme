import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Clock, Info, Wallet, PieChart } from "lucide-react";

export default async function AdminSettingsPage() {
  const openTimeSetting = await prisma.setting.findUnique({ where: { key: "open_time" } });
  const closeTimeSetting = await prisma.setting.findUnique({ where: { key: "close_time" } });
  const earnRateSetting = await prisma.setting.findUnique({ where: { key: "loyalty_earn_rate" } });
  const pointValueSetting = await prisma.setting.findUnique({ where: { key: "loyalty_point_value" } });
  const taxRateSetting = await prisma.setting.findUnique({ where: { key: "tax_rate" } });
  const serviceChargeRateSetting = await prisma.setting.findUnique({ where: { key: "service_charge_rate" } });

  const openTime = openTimeSetting?.value || "09:00";
  const closeTime = closeTimeSetting?.value || "21:00";
  const earnRate = earnRateSetting?.value || "5";
  const pointValue = pointValueSetting?.value || "1";
  const taxRate = taxRateSetting?.value || "0";
  const serviceChargeRate = serviceChargeRateSetting?.value || "0";

  async function updateHours(formData: FormData) {
    "use server";
    const newOpen = formData.get("open") as string;
    const newClose = formData.get("close") as string;

    if (newOpen) {
      await prisma.setting.upsert({
        where: { key: "open_time" },
        update: { value: newOpen },
        create: { key: "open_time", value: newOpen },
      });
    }

    if (newClose) {
      await prisma.setting.upsert({
        where: { key: "close_time" },
        update: { value: newClose },
        create: { key: "close_time", value: newClose },
      });
    }

    revalidatePath("/admin/settings");
    revalidatePath("/booking"); 
  }

  async function updateLoyalty(formData: FormData) {
    "use server";
    const newRate = formData.get("earn_rate") as string;
    const newValue = formData.get("point_value") as string;

    if (newRate) {
      await prisma.setting.upsert({
        where: { key: "loyalty_earn_rate" },
        update: { value: newRate },
        create: { key: "loyalty_earn_rate", value: newRate },
      });
    }

    if (newValue) {
      await prisma.setting.upsert({
        where: { key: "loyalty_point_value" },
        update: { value: newValue },
        create: { key: "loyalty_point_value", value: newValue },
      });
    }

    revalidatePath("/admin/settings");
  }

  async function updateFinancials(formData: FormData) {
    "use server";
    const newTax = formData.get("tax_rate") as string;
    const newService = formData.get("service_charge_rate") as string;

    if (newTax !== null) {
      await prisma.setting.upsert({
        where: { key: "tax_rate" },
        update: { value: newTax },
        create: { key: "tax_rate", value: newTax },
      });
    }

    if (newService !== null) {
      await prisma.setting.upsert({
        where: { key: "service_charge_rate" },
        update: { value: newService },
        create: { key: { key: "service_charge_rate" } as any, value: newService } as any,
      } as any);
      // Fixing the upsert call based on possible Prisma typing issues seen in lint
      await (prisma as any).setting.upsert({
        where: { key: "service_charge_rate" },
        update: { value: newService },
        create: { key: "service_charge_rate", value: newService },
      });
    }

    revalidatePath("/admin/settings");
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300 px-4 md:px-0">
      <div className="pt-2">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gold-500 uppercase tracking-tight">Pengaturan Cabang</h2>
        <p className="text-[10px] md:text-xs text-zinc-500 mt-1 uppercase tracking-widest font-bold">Konfigurasi operasional toko.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 max-w-6xl">
        {/* Jam Operasional */}
        <div className="bg-white dark:bg-zinc-900/50 p-6 md:p-8 rounded-2xl border border-zinc-100 dark:border-white/5 backdrop-blur-sm space-y-6">
          <h3 className="text-xs md:text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 uppercase tracking-widest">
            <Clock className="w-5 h-5 text-gold-500" /> Jam Operasional
          </h3>
          <form action={updateHours} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-widest">Buka</label>
                <input type="time" name="open" defaultValue={openTime} className="w-full bg-zinc-50 dark:bg-black px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold" required />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-widest">Tutup</label>
                <input type="time" name="close" defaultValue={closeTime} className="w-full bg-zinc-50 dark:bg-black px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold" required />
              </div>
            </div>
            <button type="submit" className="w-full bg-gold-500 hover:bg-gold-400 text-black font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-lg transition-all">Simpan Jam</button>
          </form>
        </div>

        {/* Financials */}
        <div className="bg-white dark:bg-zinc-900/50 p-6 md:p-8 rounded-2xl border border-zinc-100 dark:border-white/5 backdrop-blur-sm space-y-6">
          <h3 className="text-xs md:text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 uppercase tracking-widest">
            <Wallet className="w-5 h-5 text-gold-500" /> Biaya & Pajak
          </h3>
          <form action={updateFinancials} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-widest">Pajak (Tax %)</label>
                <input type="number" name="tax_rate" defaultValue={taxRate} min="0" max="100" step="0.1" className="w-full bg-zinc-50 dark:bg-black px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold" required />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-widest">Service (%)</label>
                <input type="number" name="service_charge_rate" defaultValue={serviceChargeRate} min="0" max="100" step="0.1" className="w-full bg-zinc-50 dark:bg-black px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold" required />
              </div>
            </div>
            <button type="submit" className="w-full bg-gold-500 hover:bg-gold-400 text-black font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-lg transition-all">Simpan Biaya</button>
          </form>
        </div>

        {/* Loyalty */}
        <div className="bg-white dark:bg-zinc-900/50 p-6 md:p-8 rounded-2xl border border-zinc-100 dark:border-white/5 backdrop-blur-sm space-y-6 lg:col-span-2">
          <h3 className="text-xs md:text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 uppercase tracking-widest">
            <PieChart className="w-5 h-5 text-gold-500" /> Loyalty Program
          </h3>
          <form action={updateLoyalty} className="grid md:grid-cols-3 gap-6 items-end">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-widest">Earn Rate (%)</label>
              <input type="number" name="earn_rate" defaultValue={earnRate} min="0" max="100" step="0.1" className="w-full bg-zinc-50 dark:bg-black px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold" required />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-widest">Nilai 1 Poin (Rp)</label>
              <input type="number" name="point_value" defaultValue={pointValue} min="1" className="w-full bg-zinc-50 dark:bg-black px-4 py-3 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold" required />
            </div>
            <button type="submit" className="bg-gold-500 hover:bg-gold-400 text-black font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-lg transition-all">Simpan Loyalty</button>
          </form>
        </div>
      </div>
    </div>
  );
}
