"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatMoney, todayISO } from "@/lib/utils";
import { Download, FileText } from "lucide-react";

export default function ReportsPage() {
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(todayISO());
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<{
    debit: number;
    credit: number;
    bills: number;
    members: { name: string; debit: number; credit: number }[];
  } | null>(null);

  async function loadSummary() {
    setLoading(true);
    const supabase = createClient();
    const { data: txs } = await supabase
      .from("transactions")
      .select("member_name, amount, transaction_type")
      .gte("transaction_date", from)
      .lte("transaction_date", to)
      .eq("is_deleted", false);

    let debit = 0;
    let credit = 0;
    const byMember: Record<string, { debit: number; credit: number }> = {};
    (txs || []).forEach((t) => {
      const a = Number(t.amount) || 0;
      if (!byMember[t.member_name]) byMember[t.member_name] = { debit: 0, credit: 0 };
      if (t.transaction_type === "debit") {
        debit += a;
        byMember[t.member_name].debit += a;
      } else {
        credit += a;
        byMember[t.member_name].credit += a;
      }
    });
    const members = Object.entries(byMember)
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => a.name.localeCompare(b.name));

    setSummary({ debit, credit, bills: (txs || []).length, members });
    setLoading(false);
  }

  async function exportPdf() {
    if (!summary) await loadSummary();
    const s = summary;
    // Dynamic import jspdf
    const { default: jsPDF } = await import("jspdf");
    // @ts-expect-error autotable side-effect
    await import("jspdf-autotable");
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Daily Report", 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Period: ${from} → ${to}`, 14, 26);
    doc.setTextColor(0);
    doc.setFontSize(11);
    doc.text(`Debit: ${formatMoney(s?.debit ?? 0)}  |  Credit: ${formatMoney(s?.credit ?? 0)}  |  Bills: ${s?.bills ?? 0}`, 14, 34);

    const rows = (s?.members || []).map((m) => [
      m.name,
      formatMoney(m.debit),
      formatMoney(m.credit),
      formatMoney(m.credit - m.debit),
    ]);

    // @ts-expect-error autoTable attached
    doc.autoTable({
      startY: 40,
      head: [["Member", "Debit", "Credit", "Net"]],
      body: rows,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [12, 138, 235] },
    });

    doc.save(`flybook-report-${from}-${to}.pdf`);
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-slate-500">Date-wise summary &amp; PDF export</p>
        </div>

        <Card>
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 space-y-1.5">
              <label className="text-sm font-medium text-slate-600">From</label>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full h-11 px-3.5 rounded-2xl border border-slate-200 focus-ring"
              />
            </div>
            <div className="flex-1 space-y-1.5">
              <label className="text-sm font-medium text-slate-600">To</label>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full h-11 px-3.5 rounded-2xl border border-slate-200 focus-ring"
              />
            </div>
            <Button onClick={loadSummary} loading={loading}>
              <FileText className="h-4 w-4" /> Load
            </Button>
            <Button variant="secondary" onClick={exportPdf}>
              <Download className="h-4 w-4" /> PDF
            </Button>
          </div>
        </Card>

        {summary && (
          <>
            <div className="grid grid-cols-3 gap-3">
              <Card className="!p-4 text-center">
                <div className="text-xs text-rose-500 font-medium">Debit</div>
                <div className="text-xl font-bold text-rose-600 tabular-nums">{formatMoney(summary.debit)}</div>
              </Card>
              <Card className="!p-4 text-center">
                <div className="text-xs text-emerald-500 font-medium">Credit</div>
                <div className="text-xl font-bold text-emerald-600 tabular-nums">{formatMoney(summary.credit)}</div>
              </Card>
              <Card className="!p-4 text-center">
                <div className="text-xs text-slate-500 font-medium">Bills</div>
                <div className="text-xl font-bold tabular-nums">{summary.bills}</div>
              </Card>
            </div>

            <Card>
              <h2 className="font-semibold mb-3">Members summary</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-100">
                      <th className="pb-2 font-medium">Member</th>
                      <th className="pb-2 font-medium text-right">Debit</th>
                      <th className="pb-2 font-medium text-right">Credit</th>
                      <th className="pb-2 font-medium text-right">Net</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.members.map((m) => (
                      <tr key={m.name} className="border-b border-slate-50">
                        <td className="py-2.5 font-medium">{m.name}</td>
                        <td className="py-2.5 text-right text-rose-600 tabular-nums">{formatMoney(m.debit)}</td>
                        <td className="py-2.5 text-right text-emerald-600 tabular-nums">{formatMoney(m.credit)}</td>
                        <td className="py-2.5 text-right tabular-nums font-medium">{formatMoney(m.credit - m.debit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}
