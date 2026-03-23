import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Shield, ShieldAlert, User as UserIcon } from "lucide-react";
import { revalidatePath } from "next/cache";

export default async function AdminUsersPage() {
  const session = await auth();
  const role = (session?.user as any)?.role;

  // Extra security: Only SUPER_ADMIN might be allowed to change roles of others
  // For now, let's allow ADMIN to see, and SUPER_ADMIN to edit.
  // Actually, we'll allow ADMIN to edit BARBER and CUSTOMER, but not other ADMINs.
  // Let's implement full view first.

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, role: true },
  });

  async function updateUserRole(formData: FormData) {
    "use server";
    const userId = formData.get("userId") as string;
    const newRole = formData.get("role") as string;
    
    // Protection: don't let current user demote themselves here to prevent lockout
    if (userId === session?.user?.id) {
       return; // Ideally throw an error, but simple return for now
    }

    await prisma.user.update({
      where: { id: userId },
      data: { role: newRole as any },
    });
    
    revalidatePath("/admin/users");
  }

  return (
    <div className="space-y-6 pb-8 animate-in fade-in duration-300 px-4 md:px-0">
      <div className="mb-6 pt-2">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-gold-500 uppercase tracking-tight">Manajemen User (RBAC)</h2>
        <p className="text-[10px] md:text-xs text-zinc-500 mt-1 font-bold uppercase tracking-widest">
          Atur hak akses karyawan atau admin.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((u) => (
          <div key={u.id} className="bg-white dark:bg-zinc-900/50 p-5 rounded-2xl border border-zinc-100 dark:border-white/5 flex flex-col gap-4 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full border border-zinc-100 dark:border-white/5 ${u.role === "SUPER_ADMIN" ? "bg-red-500/10 text-red-500" : u.role === "ADMIN" ? "bg-gold-500/10 text-gold-500" : "bg-zinc-100 dark:bg-white/5 text-zinc-500 dark:text-zinc-400"}`}>
                {u.role === "SUPER_ADMIN" ? <ShieldAlert className="w-5 h-5" /> : u.role === "ADMIN" ? <Shield className="w-5 h-5"/> : <UserIcon className="w-5 h-5" />}
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">{u.name || "User"}</h3>
                <p className="text-[10px] text-zinc-500 font-medium tracking-wider">{u.email}</p>
              </div>
            </div>

            <form action={updateUserRole} className="flex items-center gap-2 border-t border-zinc-100 dark:border-white/5 pt-4 mt-1">
              <input type="hidden" name="userId" value={u.id} />
              <select 
                name="role" 
                defaultValue={u.role}
                className="flex-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-white/10 text-xs rounded-xl px-4 py-3 outline-none focus:border-gold-500 text-zinc-900 dark:text-white uppercase tracking-wider font-bold"
                disabled={u.id === session?.user?.id || role !== "SUPER_ADMIN"}
              >
                <option value="CUSTOMER">Customer</option>
                <option value="BARBER">Barber / Staff</option>
                <option value="ADMIN">Admin</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </select>
              <button 
                type="submit" 
                className="bg-gold-500 hover:bg-gold-400 text-black px-5 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50 disabled:bg-zinc-100 dark:bg-zinc-800 disabled:text-zinc-500 border border-gold-400"
                disabled={u.id === session?.user?.id || role !== "SUPER_ADMIN"}
              >
                Simpan
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
