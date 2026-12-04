"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatMoney, todayISO } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface Entry {
  id: number;
  entry_date: string;
  member_name: string;
  pv_no: string;
  customer_name: string;
  amount: number;
  notes: string | null;
}

export default function Abou10kPage() {
  const [day, setDay] = useState(todayISO());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [member, setMember] = useState("");
  const [pv, setPv] = useState("");
  const [customer, setCustomer] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase
      .from("abou10k_entries")
      .select("*")
      .eq("entry_date", day)
      .order("id", { ascending: false });
    setEntries(data || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    await supabase.from("abou10k_entries").insert({
      entry_date: day,
      member_name: member.trim(),
      pv_no: pv.trim(),
      customer_name: customer.trim(),
      amount: parseFloat(amount) || 0,
      notes: notes.trim() || null,
    });
    setMember("");
    setPv("");
    setCustomer("");
    setAmount("");
    setNotes("");
    setLoading(false);
    load();
  }

  async function remove(id: number) {
    if (!confirm("Delete entry?")) return;
    const supabase = createClient();
    await supabase.from("abou10k_entries").delete().eq("id", id);
    load();
  }

  const total = entries.reduce((s, e) => s + Number(e.amount), 0);

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">ABOVE 10K</h1>
            <p className="text-sm text-slate-500">High value entries · {day}</p>
          </div>
          <input
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="h-10 px-3 rounded-2xl border border-slate-200 bg-white text-sm focus-ring"
          />
        </div>

        <Card className="!p-4 flex justify-between">
          <span className="text-sm text-slate-500">Total</span>
          <span className="text-xl font-bold tabular-nums">{formatMoney(total)}</span>
        </Card>

        <Card>
          <form onSubmit={save} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Member" value={member} onChange={(e) => setMember(e.target.value)} required />
            <Input label="PV No" value={pv} onChange={(e) => setPv(e.target.value)} required />
            <Input label="Customer" value={customer} onChange={(e) => setCustomer(e.target.value)} required />
            <Input label="Amount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <div className="sm:col-span-2">
              <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" loading={loading}><Plus className="h-4 w-4" /> Save</Button>
            </div>
          </form>
        </Card>

        <div className="space-y-2">
          {entries.map((e) => (
            <div key={e.id} className="bento p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{e.pv_no} · {e.customer_name}</div>
                <div className="text-sm text-slate-500">{e.member_name}</div>
              </div>
              <div className="font-bold tabular-nums">{formatMoney(e.amount)}</div>
              <button onClick={() => remove(e.id)} className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
