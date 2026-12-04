import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";
import { MembersClient } from "./MembersClient";

export default async function MembersPage() {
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

  const { data: members } = await supabase
    .from("members")
    .select("*")
    .order("name");

  return (
    <AppShell username={username}>
      <MembersClient members={members || []} />
    </AppShell>
  );
}
