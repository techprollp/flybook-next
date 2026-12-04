import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { formatMoney, todayISO } from "@/lib/utils";
import Link from "next/link";
import {
  Receipt,
  Coins,
  Users,
  FileText,
  Calendar,
  Package,
  Banknote,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const sp = await searchParams;
  const day = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : todayISO();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let username = "User";
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("username, display_name")
      .eq("id", user.id)
      .maybeSingle();
    username = profile?.display_name || profile?.username || user.email?.split("@")[0] || "User";
  }

  const { data: txs } = await supabase
    .from("transactions")
    .select("amount, transaction_type")
    .eq("transaction_date", day)
    .eq("is_deleted", false);

  const { data: coins } = await supabase
    .from("member_coins")
    .select("coin_balance, total_payment")
    .eq("coin_date", day);

  const { count: membersCount } = await supabase
    .from("members")
    .select("*", { count: "exact", head: true });

  let debit = 0;
  let credit = 0;
  (txs || []).forEach((t) => {
    const a = Number(t.amount) || 0;
    if (t.transaction_type === "debit") debit += a;
    else credit += a;
  });
  const net = credit - debit;
  const coinTotal = (coins || []).reduce((s, c) => s + (Number(c.coin_balance) || 0), 0);

  const tiles = [
    { href: "/bills", label: "Daily Bills", desc: "Debit & credit", icon: Receipt, tone: "bg-blue-50 text-blue-600" },
    { href: "/coins", label: "Daily Coins", desc: "Member balances", icon: Coins, tone: "bg-amber-50 text-amber-600" },
    { href: "/members", label: "Members", desc: "Directory", icon: Users, tone: "bg-slate-100 text-slate-600" },
    { href: "/notes", label: "Notes", desc: "Daily notes", icon: FileText, tone: "bg-violet-50 text-violet-600" },
    { href: "/denomination", label: "Denomination", desc: "Cash count", icon: Banknote, tone: "bg-teal-50 text-teal-600" },
    { href: "/flyncnd", label: "FLYNCND", desc: "AWB entries", icon: Package, tone: "bg-sky-50 text-sky-600" },
    { href: "/day-open", label: "Day Open", desc: "Lock dates", icon: Calendar, tone: "bg-indigo-50 text-indigo-600" },
    { href: "/reports", label: "Reports", desc: "PDF exports", icon: FileText, tone: "bg-emerald-50 text-emerald-600" },
  ];

  return (
    <AppShell username={username}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-500 mt-0.5">{day}</p>
          </div>
          <form className="flex items-center gap-2">
            <input
              type="date"
              name="date"
              defaultValue={day}
              className="h-10 px-3 rounded-2xl border border-slate-200 bg-white text-sm focus-ring"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-2xl bg-brand-600 text-white text-sm font-medium hover:bg-brand-700"
            >
              Go
            </button>
          </form>
        </div>

        {/* Totals */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="!p-4">
            <div className="flex items-center gap-2 text-rose-600 text-xs font-medium mb-1">
              <TrendingDown className="h-3.5 w-3.5" /> Debit
            </div>
            <div className="text-xl font-bold tabular-nums text-rose-600">{formatMoney(debit)}</div>
          </Card>
          <Card className="!p-4">
            <div className="flex items-center gap-2 text-emerald-600 text-xs font-medium mb-1">
              <TrendingUp className="h-3.5 w-3.5" /> Credit
            </div>
            <div className="text-xl font-bold tabular-nums text-emerald-600">{formatMoney(credit)}</div>
          </Card>
          <Card className="!p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-1">
              <Wallet className="h-3.5 w-3.5" /> Net
            </div>
            <div className={`text-xl font-bold tabular-nums ${net >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              {formatMoney(net)}
            </div>
          </Card>
          <Card className="!p-4">
            <div className="flex items-center gap-2 text-amber-600 text-xs font-medium mb-1">
              <Coins className="h-3.5 w-3.5" /> Coins
            </div>
            <div className="text-xl font-bold tabular-nums text-amber-700">{formatMoney(coinTotal)}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{membersCount ?? 0} members</div>
          </Card>
        </div>

        {/* Bento tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.href}
                href={t.href}
                className="bento p-4 hover:shadow-bento-lg transition-shadow active:scale-[0.98]"
              >
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${t.tone} mb-3`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="font-semibold text-sm text-slate-900">{t.label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{t.desc}</div>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
