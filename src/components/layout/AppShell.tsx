"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Receipt,
  Coins,
  Users,
  FileText,
  Calendar,
  LogOut,
  Menu,
  X,
  Package,
  Banknote,
} from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/bills", label: "Bills", icon: Receipt },
  { href: "/coins", label: "Coins", icon: Coins },
  { href: "/members", label: "Members", icon: Users },
  { href: "/notes", label: "Notes", icon: FileText },
  { href: "/denomination", label: "Denom", icon: Banknote },
  { href: "/flyncnd", label: "FLYNCND", icon: Package },
  { href: "/abou10k", label: "Above 10K", icon: Receipt },
  { href: "/day-open", label: "Day Open", icon: Calendar },
  { href: "/reports", label: "Reports", icon: FileText },
];

export function AppShell({
  children,
  username,
}: {
  children: React.ReactNode;
  username?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-dvh flex flex-col md:flex-row bg-surface">
      <header className="md:hidden sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-black/[0.06] px-4 h-14 flex items-center justify-between">
        <button
          onClick={() => setOpen(true)}
          className="p-2 -ml-2 rounded-xl hover:bg-slate-100"
          aria-label="Menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-semibold text-brand-700 tracking-tight">FlyBook</span>
        <button
          onClick={logout}
          className="p-2 -mr-2 rounded-xl hover:bg-slate-100 text-slate-500"
          aria-label="Logout"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-xl p-4 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <span className="text-lg font-bold text-brand-700">FlyBook</span>
              <button onClick={() => setOpen(false)} className="p-2 rounded-xl hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {nav.map((item) => {
                const active = pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 h-11 rounded-2xl text-sm font-medium transition-colors",
                      active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
              {username || "User"}
            </div>
          </aside>
        </div>
      )}

      <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-white border-r border-black/[0.06] min-h-dvh sticky top-0">
        <div className="px-5 h-16 flex items-center">
          <span className="text-xl font-bold text-brand-700 tracking-tight">FlyBook</span>
        </div>
        <nav className="flex-1 px-3 space-y-0.5">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 h-11 rounded-2xl text-sm font-medium transition-colors",
                  active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <div className="text-xs text-slate-500 mb-2 truncate">{username || "User"}</div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-rose-600 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 max-w-6xl mx-auto w-full pb-20 md:pb-6">
        {children}
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/90 backdrop-blur-xl border-t border-black/[0.06] safe-bottom">
        <div className="flex justify-around h-14">
          {nav.slice(0, 5).map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center flex-1 gap-0.5 text-[10px] font-medium",
                  active ? "text-brand-600" : "text-slate-400"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
