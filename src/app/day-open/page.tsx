"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { todayISO } from "@/lib/utils";
import { Lock, Unlock } from "lucide-react";

interface DayRow {
  day_date: string;
  is_open: boolean;
  opened_by: string | null;
  closed_by: string | null;
}

export default function DayOpenPage() {
  const [date, setDate] = useState(todayISO());
  const [status, setStatus] = useState<DayRow | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase
      .from("day_status")
      .select("*")
      .eq("day_date", date)
      .maybeSingle();
    setStatus(data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const isToday = date === todayISO();
  const isOpen = status ? status.is_open : isToday;

  async function setOpen(open: boolean) {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const who = user?.email?.split("@")[0] || "user";
    const payload = {
      day_date: date,
      is_open: open,
      ...(open
        ? { opened_by: who, opened_at: new Date().toISOString() }
        : { closed_by: who, closed_at: new Date().toISOString() }),
    };
    await supabase.from("day_status").upsert(payload, { onConflict: "day_date" });
    await load();
    setLoading(false);
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Day Open / Close</h1>
          <p className="text-sm text-slate-500">
            Closed days cannot be edited (bills, coins, notes, denomination).
          </p>
        </div>

        <Card className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-600">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full max-w-xs h-11 px-3.5 rounded-2xl border border-slate-200 focus-ring"
            />
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
              isOpen ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            }`}
          >
            {isOpen ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            {isOpen ? "Open" : "Closed"}
            {!status && isToday && " (default for today)"}
            {!status && !isToday && " (default closed)"}
          </div>

          {status && (
            <div className="text-xs text-slate-500 space-y-0.5">
              {status.opened_by && <div>Opened by {status.opened_by}</div>}
              {status.closed_by && <div>Closed by {status.closed_by}</div>}
            </div>
          )}

          <div className="flex gap-2">
            <Button onClick={() => setOpen(true)} loading={loading} disabled={isOpen} variant="success">
              <Unlock className="h-4 w-4" /> Open day
            </Button>
            <Button onClick={() => setOpen(false)} loading={loading} disabled={!isOpen} variant="danger">
              <Lock className="h-4 w-4" /> Close day
            </Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
