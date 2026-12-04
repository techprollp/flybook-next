"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { todayISO } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";

interface Note {
  id: number;
  note_date: string;
  title: string;
  content: string;
}

export default function NotesPage() {
  const [day, setDay] = useState(todayISO());
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase
      .from("daily_notes")
      .select("*")
      .eq("note_date", day)
      .order("id", { ascending: false });
    setNotes(data || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    await supabase.from("daily_notes").insert({
      note_date: day,
      title: title.trim(),
      content: content.trim(),
    });
    setTitle("");
    setContent("");
    setLoading(false);
    load();
  }

  async function remove(id: number) {
    if (!confirm("Delete note?")) return;
    const supabase = createClient();
    await supabase.from("daily_notes").delete().eq("id", id);
    load();
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Daily Notes</h1>
            <p className="text-sm text-slate-500">{day}</p>
          </div>
          <input
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="h-10 px-3 rounded-2xl border border-slate-200 bg-white text-sm focus-ring"
          />
        </div>

        <Card>
          <form onSubmit={save} className="space-y-3">
            <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-600">Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 focus-ring resize-y"
              />
            </div>
            <Button type="submit" loading={loading}>
              <Plus className="h-4 w-4" /> Save note
            </Button>
          </form>
        </Card>

        <div className="space-y-2">
          {notes.length === 0 && (
            <Card className="text-center text-slate-400 py-10">No notes for this day</Card>
          )}
          {notes.map((n) => (
            <div key={n.id} className="bento p-4 flex gap-3">
              <div className="flex-1 min-w-0">
                {n.title && <div className="font-semibold">{n.title}</div>}
                <div className="text-sm text-slate-600 whitespace-pre-wrap">{n.content}</div>
              </div>
              <button
                onClick={() => remove(n.id)}
                className="p-2 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 self-start"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
