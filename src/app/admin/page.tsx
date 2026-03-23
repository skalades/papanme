import Link from "next/link";
import { 
  Users, 
  Scissors, 
  Settings, 
  BarChart, 
  Package, 
  UserCog,
  Briefcase,
  Banknote
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  // Fetch high-level stats for the dashboard
  const staffCount = await prisma.staff.count({ where: { active: true } });
  const serviceCount = await prisma.service.count();

  const menuItems = [
    {
      title: "Layanan",
      icon: <Scissors className="w-8 h-8 text-emerald-600 mb-2" />,
      href: "/admin/services",
      description: `${serviceCount} master services`,
      bgColor: "bg-emerald-50",
    },
    {
      title: "Karyawan",
      icon: <UserCog className="w-8 h-8 text-blue-600 mb-2" />,
      href: "/admin/staff",
      description: `${staffCount} staf aktif`,
      bgColor: "bg-blue-50",
    },
    {
      title: "Hak Akses User",
      icon: <Users className="w-8 h-8 text-indigo-600 mb-2" />,
      href: "/admin/users",
      description: "Atur role & admin",
      bgColor: "bg-indigo-50",
    },
    {
      title: "Data Pelanggan",
      icon: <Users className="w-8 h-8 text-gold-600 mb-2" />,
      href: "/admin/customers",
      description: "Loyalitas & Riwayat",
      bgColor: "bg-gold-50",
    },
    {
      title: "Inventaris / Stok",
      icon: <Package className="w-8 h-8 text-amber-600 mb-2" />,
      href: "/admin/products",
      description: "Manajemen suplai",
      bgColor: "bg-amber-50",
    },
    {
      title: "Laporan & Analitik",
      icon: <BarChart className="w-8 h-8 text-purple-600 mb-2" />,
      href: "/admin/reports",
      description: "Laba & Transaksi",
      bgColor: "bg-purple-50",
    },
    {
      title: "Pengaturan Cabang",
      icon: <Settings className="w-8 h-8 text-slate-600 mb-2" />,
      href: "/admin/settings",
      description: "Jam operasional",
      bgColor: "bg-slate-50",
    },
    {
      title: "Komisi Staf",
      icon: <Briefcase className="w-8 h-8 text-teal-600 mb-2" />,
      href: "/admin/commissions",
      description: "Pengaturan bagi hasil",
      bgColor: "bg-teal-50",
    },
    {
      title: "Arus Kas Keluar",
      icon: <Banknote className="w-8 h-8 text-rose-600 mb-2" />,
      href: "/admin/expenses",
      description: "Pengeluaran harian",
      bgColor: "bg-rose-50",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="px-4 md:px-0">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gold-500 tracking-tight uppercase">
          Halo, Admin 👋
        </h2>
        <p className="text-xs text-zinc-500 mt-1 uppercase tracking-widest font-bold">
          Kendali Penuh PAPA & ME
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-4 md:px-0">
        {menuItems.map((item, index) => (
          <Link
            key={index}
            href={item.href}
            className="flex flex-col items-start p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-white/5 hover:border-gold-500/50 hover:bg-zinc-100 dark:bg-zinc-800/80 transition-all active:scale-[0.98] group"
          >
            <div className={`p-3 rounded-xl bg-zinc-50 dark:bg-black border border-zinc-100 dark:border-white/5 w-full flex justify-center group-hover:scale-110 transition-transform duration-300`}>
              {item.icon}
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                {item.title}
              </h3>
              <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest font-medium">
                {item.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
