"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { MemberCoin } from "@/types/database";
import { Plus, Trash2, Pencil, X } from "lucide-react";

interface Props {
  day: string;
  coins: MemberCoin[];
  members: string[];
  isOpen: boolean;
}

const empty = {
  member_name: "",
  branch: "",
  today_payment: "",
  old_payment: "",
  coin_balance: "",
  notes: "",
};

export function CoinsClient({ day, coins, members, isOpen }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [error, setError] = useState("");

  const totalBalance = coins.reduce((s, c) => s + Number(c.coin_balance), 0);

  function setField(k: string, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function startEdit(c: MemberCoin) {
    setEditId(c.id);
    setForm({
      member_name: c.member_name,
      branch: c.branch || "",
      today_payment: String(c.today_payment),
      old_payment: String(c.old_payment),
      coin_balance: String(c.coin_balance),
      notes: c.notes || "",
    });
    setShowForm(true);
  }

  function cancel() {
    setEditId(null);
    setForm(empty);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isOpen) return;
    setLoading(true);
    setError("");
    const supabase = createClient();
    const today_payment = parseFloat(form.today_payment) || 0;
    const old_payment = parseFloat(form.old_payment) || 0;
    const payload = {
      member_name: form.member_name.trim(),
      branch: form.branch.trim(),
      coin_date: day,
      today_payment,
      old_payment,
      total_payment: today_payment + old_payment,
      coin_balance: parseFloat(form.coin_balance) || 0,
      notes: form.notes.trim() || null,
    };
    if (editId) {
      const { error: err } = await supabase
        .from("member_coins")
        .update(payload)
        .eq("id", editId);
      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
    } else {
      const { error: err } = await supabase.from("member_coins").insert(payload);
      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
    }
    if (payload.member_name) {
      await supabase.from("members").upsert(
        { name: payload.member_name },
        { onConflict: "name", ignoreDuplicates: true }
      );
    }
    cancel();
    setLoading(false);
    router.refresh();
  }

  async function remove(id: number) {
    if (!isOpen || !confirm("Delete this coin entry?")) return;
    const supabase = createClient();
    await supabase.from("member_coins").delete().eq("id", id);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Daily Coins</h1>
          <p className="text-sm text-slate-500">
            {day}
            {!isOpen && <span className="ml-2 text-rose-600 font-medium">· Closed</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={day}
            onChange={(e) => {
              window.location.href = `/coins?from=${e.target.value}`;
            }}
            className="h-10 px-3 rounded-2xl border border-slate-200 bg-white text-sm focus-ring"
          />
          <Button size="sm" variant={showForm ? "secondary" : "primary"} onClick={() => setShowForm((s) => !s)}>
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? "Hide" : "Add"}
          </Button>
        </div>
      </div>

      <Card className="!p-4 flex justify-between items-center">
        <span className="text-sm text-slate-500">Total coin balance</span>
        <span className="text-xl font-bold text-amber-700 tabular-nums">{formatMoney(totalBalance)}</span>
      </Card>

      {showForm && (
        <Card>
          <h2 className="font-semibold mb-4">{editId ? "Edit coins" : "New coin entry"}</h2>
          <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-600">Member</label>
              <input
                list="coin-members"
                value={form.member_name}
                onChange={(e) => setField("member_name", e.target.value)}
                required
                disabled={!isOpen}
                className="w-full h-11 px-3.5 rounded-2xl border border-slate-200 bg-white focus-ring"
              />
              <datalist id="coin-members">
                {members.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
            <Input label="Branch" value={form.branch} onChange={(e) => setField("branch", e.target.value)} disabled={!isOpen} />
            <Input label="Today payment" type="number" step="0.01" value={form.today_payment} onChange={(e) => setField("today_payment", e.target.value)} disabled={!isOpen} />
            <Input label="Old payment" type="number" step="0.01" value={form.old_payment} onChange={(e) => setField("old_payment", e.target.value)} disabled={!isOpen} />
            <Input label="Coin balance" type="number" step="0.01" value={form.coin_balance} onChange={(e) => setField("coin_balance", e.target.value)} disabled={!isOpen} />
            <Input label="Notes" value={form.notes} onChange={(e) => setField("notes", e.target.value)} disabled={!isOpen} />
            {error && <div className="sm:col-span-2 text-sm text-rose-600">{error}</div>}
            <div className="sm:col-span-2 flex gap-2">
              <Button type="submit" loading={loading} disabled={!isOpen}>{editId ? "Update" : "Save"}</Button>
              {editId && <Button type="button" variant="secondary" onClick={cancel}>Cancel</Button>}
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-2">
        {coins.length === 0 && <Card className="text-center text-slate-400 py-10">No coin entries</Card>}
        {coins.map((c) => (
          <div key={c.id} className="bento p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{c.member_name}</div>
              <div className="text-xs text-slate-500">
                Today {formatMoney(c.today_payment)} · Old {formatMoney(c.old_payment)} · Total {formatMoney(c.total_payment)}
              </div>
            </div>
            <div className="text-lg font-bold text-amber-700 tabular-nums">{formatMoney(c.coin_balance)}</div>
            <button onClick={() => startEdit(c)} disabled={!isOpen} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
              <Pencil className="h-4 w-4" />
            </button>
            <button onClick={() => remove(c.id)} disabled={!isOpen} className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
