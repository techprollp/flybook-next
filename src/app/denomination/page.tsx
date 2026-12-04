"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatMoney, todayISO } from "@/lib/utils";

const NOTES = [
  { key: "n1000", label: "1000", value: 1000 },
  { key: "n500", label: "500", value: 500 },
  { key: "n200", label: "200", value: 200 },
  { key: "n100", label: "100", value: 100 },
  { key: "n50", label: "50", value: 50 },
  { key: "n20", label: "20", value: 20 },
  { key: "n10", label: "10", value: 10 },
  { key: "n5", label: "5", value: 5 },
  { key: "c1", label: "1", value: 1 },
  { key: "c050", label: "0.50", value: 0.5 },
  { key: "c025", label: "0.25", value: 0.25 },
  { key: "c010", label: "0.10", value: 0.1 },
  { key: "c005", label: "0.05", value: 0.05 },
] as const;

type Counts = Record<(typeof NOTES)[number]["key"], number>;

const zeroCounts = (): Counts =>
  Object.fromEntries(NOTES.map((n) => [n.key, 0])) as Counts;

export default function DenominationPage() {
  const [day, setDay] = useState(todayISO());
  const [counts, setCounts] = useState<Counts>(zeroCounts());
  const [id, setId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const total = NOTES.reduce((s, n) => s + (counts[n.key] || 0) * n.value, 0);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase
      .from("daily_denomination")
      .select("*")
      .eq("denom_date", day)
      .maybeSingle();
    if (data) {
      setId(data.id);
      const c = zeroCounts();
      NOTES.forEach((n) => {
        c[n.key] = Number(data[n.key]) || 0;
      });
      setCounts(c);
    } else {
      setId(null);
      setCounts(zeroCounts());
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  async function save() {
    setLoading(true);
    setSaved(false);
    const supabase = createClient();
    const payload = {
      denom_date: day,
      ...counts,
      total_amount: total,
    };
    if (id) {
      await supabase.from("daily_denomination").update(payload).eq("id", id);
    } else {
      const { data } = await supabase
        .from("daily_denomination")
        .insert(payload)
        .select("id")
        .single();
      if (data) setId(data.id);
    }
    setLoading(false);
    setSaved(true);
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Denomination</h1>
            <p className="text-sm text-slate-500">AED cash count · {day}</p>
          </div>
          <input
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="h-10 px-3 rounded-2xl border border-slate-200 bg-white text-sm focus-ring"
          />
        </div>

        <Card className="!p-4 flex justify-between items-center">
          <span className="text-sm text-slate-500">Total</span>
          <span className="text-2xl font-bold tabular-nums text-teal-700">{formatMoney(total)}</span>
        </Card>

        <Card>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {NOTES.map((n) => (
              <div key={n.key} className="space-y-1">
                <label className="text-xs font-medium text-slate-500">AED {n.label}</label>
                <input
                  type="number"
                  min={0}
                  value={counts[n.key] || 0}
                  onChange={(e) =>
                    setCounts((c) => ({ ...c, [n.key]: parseInt(e.target.value, 10) || 0 }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 focus-ring text-sm tabular-nums"
                />
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button onClick={save} loading={loading}>Save</Button>
            {saved && <span className="text-sm text-emerald-600">Saved</span>}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
