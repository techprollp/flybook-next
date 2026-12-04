import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";
import { BillsClient } from "./BillsClient";
import { todayISO } from "@/lib/utils";

export default async function BillsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const sp = await searchParams;
  const day =
    sp.from && /^\d{4}-\d{2}-\d{2}$/.test(sp.from) ? sp.from : todayISO();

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
    username =
      profile?.display_name ||
      profile?.username ||
      user.email?.split("@")[0] ||
      "User";
  }

  const { data: transactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("transaction_date", day)
    .eq("is_deleted", false)
    .order("id", { ascending: false });

  const { data: members } = await supabase
    .from("members")
    .select("name")
    .order("name");

  const { data: dayStatus } = await supabase
    .from("day_status")
    .select("*")
    .eq("day_date", day)
    .maybeSingle();

  // Today is open by default; other days closed unless opened
  const isToday = day === todayISO();
  const isOpen = dayStatus ? dayStatus.is_open : isToday;

  return (
    <AppShell username={username}>
      <BillsClient
        day={day}
        transactions={transactions || []}
        members={(members || []).map((m) => m.name)}
        isOpen={isOpen}
        username={username}
      />
    </AppShell>
  );
}
