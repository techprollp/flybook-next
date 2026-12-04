"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Member } from "@/types/database";
import { Plus, Trash2, Pencil, X } from "lucide-react";

export function MembersClient({ members }: { members: Member[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [q, setQ] = useState("");

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(q.toLowerCase()) ||
      (m.phone || "").includes(q)
  );

  function startEdit(m: Member) {
    setEditId(m.id);
    setName(m.name);
    setPhone(m.phone || "");
    setNotes(m.notes || "");
    setShowForm(true);
  }

  function cancel() {
    setEditId(null);
    setName("");
    setPhone("");
    setNotes("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const payload = {
      name: name.trim(),
      phone: phone.trim() || null,
      notes: notes.trim() || null,
    };
    if (editId) {
      await supabase.from("members").update(payload).eq("id", editId);
    } else {
      await supabase.from("members").insert(payload);
    }
    cancel();
    setLoading(false);
    router.refresh();
  }

  async function remove(id: number) {
    if (!confirm("Delete this member?")) return;
    const supabase = createClient();
    await supabase.from("members").delete().eq("id", id);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Members</h1>
          <p className="text-sm text-slate-500">{members.length} members</p>
        </div>
        <Button size="sm" onClick={() => setShowForm((s) => !s)}>
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Hide" : "Add"}
        </Button>
      </div>

      <Input
        placeholder="Search members…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {showForm && (
        <Card>
          <h2 className="font-semibold mb-4">{editId ? "Edit member" : "New member"}</h2>
          <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <div className="sm:col-span-2">
              <Input label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="sm:col-span-2 flex gap-2">
              <Button type="submit" loading={loading}>{editId ? "Update" : "Save"}</Button>
              {editId && <Button type="button" variant="secondary" onClick={cancel}>Cancel</Button>}
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-2">
        {filtered.length === 0 && (
          <Card className="text-center text-slate-400 py-10">No members found</Card>
        )}
        {filtered.map((m) => (
          <div key={m.id} className="bento p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{m.name}</div>
              {m.phone && <div className="text-sm text-slate-500">{m.phone}</div>}
              {m.notes && <div className="text-xs text-slate-400 mt-0.5">{m.notes}</div>}
            </div>
            <button onClick={() => startEdit(m)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
              <Pencil className="h-4 w-4" />
            </button>
            <button onClick={() => remove(m.id)} className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
