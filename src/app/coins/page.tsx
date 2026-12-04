import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";
import { CoinsClient } from "./CoinsClient";
import { todayISO } from "@/lib/utils";

export default async function CoinsPage({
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

  const { data: coins } = await supabase
    .from("member_coins")
    .select("*")
    .eq("coin_date", day)
    .order("member_name");

  const { data: members } = await supabase
    .from("members")
    .select("name")
    .order("name");

  const { data: dayStatus } = await supabase
    .from("day_status")
    .select("*")
    .eq("day_date", day)
    .maybeSingle();

  const isToday = day === todayISO();
  const isOpen = dayStatus ? dayStatus.is_open : isToday;

  return (
    <AppShell username={username}>
      <CoinsClient
        day={day}
        coins={coins || []}
        members={(members || []).map((m) => m.name)}
        isOpen={isOpen}
      />
    </AppShell>
  );
}
