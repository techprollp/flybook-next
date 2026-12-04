"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatMoney, nowTime } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import type { Transaction } from "@/types/database";
import { Plus, Trash2, Check, Pencil, X } from "lucide-react";

interface Props {
  day: string;
  transactions: Transaction[];
  members: string[];
  isOpen: boolean;
  username: string;
}

const emptyForm = {
  bill_name: "",
  member_name: "",
  branch: "",
  amount: "",
  invoice_amount: "",
  courier_charge: "",
  transaction_type: "debit" as "debit" | "credit",
  transaction_time: "",
  notes: "",
};

export function BillsClient({ day, transactions, members, isOpen, username }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({ ...emptyForm, transaction_time: nowTime() });
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(true);

  const debit = transactions
    .filter((t) => t.transaction_type === "debit")
    .reduce((s, t) => s + Number(t.amount), 0);
  const credit = transactions
    .filter((t) => t.transaction_type === "credit")
    .reduce((s, t) => s + Number(t.amount), 0);

  function setField(key: string, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function startEdit(t: Transaction) {
    setEditId(t.id);
    setForm({
      bill_name: t.bill_name,
      member_name: t.member_name,
      branch: t.branch || "",
      amount: String(t.amount),
      invoice_amount: String(t.invoice_amount || 0),
      courier_charge: String(t.courier_charge || 0),
      transaction_type: t.transaction_type,
      transaction_time: t.transaction_time || "",
      notes: t.notes || "",
    });
    setShowForm(true);
  }

  function cancelEdit() {
    setEditId(null);
    setForm({ ...emptyForm, transaction_time: nowTime() });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isOpen) {
      setError("This day is closed. Open it from Day Open first.");
      return;
    }
    setLoading(true);
    setError("");
    const supabase = createClient();
    const payload = {
      bill_name: form.bill_name.trim(),
      member_name: form.member_name.trim(),
      branch: form.branch.trim(),
      amount: parseFloat(form.amount) || 0,
      invoice_amount: parseFloat(form.invoice_amount) || 0,
      courier_charge: parseFloat(form.courier_charge) || 0,
      transaction_type: form.transaction_type,
      transaction_date: day,
      transaction_time: form.transaction_time || null,
      notes: form.notes.trim() || null,
      updated_by: username,
    };

    if (editId) {
      const { error: err } = await supabase
        .from("transactions")
        .update(payload)
        .eq("id", editId);
      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
    } else {
      const { error: err } = await supabase.from("transactions").insert({
        ...payload,
        created_by: username,
        is_deleted: false,
        is_ticked: false,
      });
      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
    }

    // Ensure member exists
    if (payload.member_name) {
      await supabase.from("members").upsert(
        { name: payload.member_name },
        { onConflict: "name", ignoreDuplicates: true }
      );
    }

    cancelEdit();
    setLoading(false);
    router.refresh();
  }

  async function softDelete(id: number) {
    if (!isOpen) return;
    if (!confirm("Delete this bill?")) return;
    const supabase = createClient();
    await supabase
      .from("transactions")
      .update({ is_deleted: true, updated_by: username })
      .eq("id", id);
    router.refresh();
  }

  async function toggleTick(id: number, current: boolean) {
    if (!isOpen) return;
    const supabase = createClient();
    await supabase
      .from("transactions")
      .update({ is_ticked: !current, updated_by: username })
      .eq("id", id);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Daily Bills</h1>
          <p className="text-sm text-slate-500">
            {day}
            {!isOpen && (
              <span className="ml-2 text-rose-600 font-medium">· Closed</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={day}
            onChange={(e) => {
              window.location.href = `/bills?from=${e.target.value}`;
            }}
            className="h-10 px-3 rounded-2xl border border-slate-200 bg-white text-sm focus-ring"
          />
          <Button
            size="sm"
            variant={showForm ? "secondary" : "primary"}
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? "Hide" : "Add"}
          </Button>
        </div>
      </div>

      {/* Totals strip */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="!p-3 text-center">
          <div className="text-[11px] text-rose-500 font-medium">Debit</div>
          <div className="text-lg font-bold text-rose-600 tabular-nums">{formatMoney(debit)}</div>
        </Card>
        <Card className="!p-3 text-center">
          <div className="text-[11px] text-emerald-500 font-medium">Credit</div>
          <div className="text-lg font-bold text-emerald-600 tabular-nums">{formatMoney(credit)}</div>
        </Card>
        <Card className="!p-3 text-center">
          <div className="text-[11px] text-slate-500 font-medium">Net</div>
          <div
            className={`text-lg font-bold tabular-nums ${
              credit - debit >= 0 ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {formatMoney(credit - debit)}
          </div>
        </Card>
      </div>

      {/* Form */}
      {showForm && (
        <Card>
          <h2 className="font-semibold mb-4">{editId ? "Edit bill" : "New bill"}</h2>
          <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Bill name"
              value={form.bill_name}
              onChange={(e) => setField("bill_name", e.target.value)}
              required
              disabled={!isOpen}
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-600">Member</label>
              <input
                list="member-list"
                value={form.member_name}
                onChange={(e) => setField("member_name", e.target.value)}
                required
                disabled={!isOpen}
                className="w-full h-11 px-3.5 rounded-2xl border border-slate-200 bg-white focus-ring"
                placeholder="Member name"
              />
              <datalist id="member-list">
                {members.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>
            <Input
              label="Branch"
              value={form.branch}
              onChange={(e) => setField("branch", e.target.value)}
              disabled={!isOpen}
            />
            <Select
              label="Type"
              value={form.transaction_type}
              onChange={(e) => setField("transaction_type", e.target.value)}
              disabled={!isOpen}
            >
              <option value="debit">Debit</option>
              <option value="credit">Credit</option>
            </Select>
            <Input
              label="Amount"
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) => setField("amount", e.target.value)}
              required
              disabled={!isOpen}
            />
            <Input
              label="Time"
              type="time"
              step="1"
              value={form.transaction_time?.slice(0, 8) || ""}
              onChange={(e) => setField("transaction_time", e.target.value)}
              disabled={!isOpen}
            />
            <Input
              label="Invoice amount"
              type="number"
              step="0.01"
              value={form.invoice_amount}
              onChange={(e) => setField("invoice_amount", e.target.value)}
              disabled={!isOpen}
            />
            <Input
              label="Courier charge"
              type="number"
              step="0.01"
              value={form.courier_charge}
              onChange={(e) => setField("courier_charge", e.target.value)}
              disabled={!isOpen}
            />
            <div className="sm:col-span-2">
              <Input
                label="Notes"
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
                disabled={!isOpen}
              />
            </div>
            {error && (
              <div className="sm:col-span-2 text-sm text-rose-600 bg-rose-50 rounded-xl px-3 py-2">
                {error}
              </div>
            )}
            <div className="sm:col-span-2 flex gap-2">
              <Button type="submit" loading={loading} disabled={!isOpen}>
                {editId ? "Update" : "Save"}
              </Button>
              {editId && (
                <Button type="button" variant="secondary" onClick={cancelEdit}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      {/* List */}
      <div className="space-y-2">
        {transactions.length === 0 && (
          <Card className="text-center text-slate-400 py-10">No bills for this day</Card>
        )}
        {transactions.map((t) => (
          <div
            key={t.id}
            className={`bento p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${
              t.is_ticked ? "opacity-70" : ""
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                    t.transaction_type === "debit"
                      ? "bg-rose-50 text-rose-600"
                      : "bg-emerald-50 text-emerald-600"
                  }`}
                >
                  {t.transaction_type}
                </span>
                <span className="font-semibold text-slate-900 truncate">{t.bill_name}</span>
              </div>
              <div className="text-sm text-slate-500 mt-0.5">
                {t.member_name}
                {t.branch ? ` · ${t.branch}` : ""}
                {t.transaction_time ? ` · ${t.transaction_time}` : ""}
              </div>
              {t.notes && <div className="text-xs text-slate-400 mt-1">{t.notes}</div>}
            </div>
            <div
              className={`text-lg font-bold tabular-nums ${
                t.transaction_type === "debit" ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              {formatMoney(t.amount)}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleTick(t.id, t.is_ticked)}
                disabled={!isOpen}
                className={`p-2 rounded-xl ${
                  t.is_ticked ? "bg-emerald-50 text-emerald-600" : "hover:bg-slate-100 text-slate-400"
                }`}
                title="Tick"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={() => startEdit(t)}
                disabled={!isOpen}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
                title="Edit"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => softDelete(t.id)}
                disabled={!isOpen}
                className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
