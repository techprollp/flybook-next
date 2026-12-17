/**
 * Day open / close helpers — ported from PHP.
 * Today is open by default; other dates closed until opened.
 */

import { query, queryOne, execute } from "./db";
import type { RowDataPacket } from "mysql2";
import { format } from "date-fns";

export function todayUAE(): string {
  const d = new Date();
  const uae = new Date(d.getTime() + 4 * 60 * 60 * 1000);
  return format(uae, "yyyy-MM-dd");
}

export async function isDateOpen(date: string): Promise<boolean> {
  if (date === todayUAE()) {
    const row = await queryOne<RowDataPacket & { is_open: number }>(
      "SELECT is_open FROM day_status WHERE day_date = ? LIMIT 1",
      [date]
    );
    if (!row) return true;
    return row.is_open === 1;
  }
  const row = await queryOne<RowDataPacket & { is_open: number }>(
    "SELECT is_open FROM day_status WHERE day_date = ? LIMIT 1",
    [date]
  );
  if (!row) return false;
  return row.is_open === 1;
}

export async function openWorkingDate(date: string, by: string): Promise<void> {
  await execute(
    `INSERT INTO day_status (day_date, is_open, opened_by, opened_at, closed_by, closed_at)
     VALUES (?, 1, ?, NOW(), NULL, NULL)
     ON DUPLICATE KEY UPDATE is_open=1, opened_by=VALUES(opened_by), opened_at=NOW(), closed_by=NULL, closed_at=NULL`,
    [date, by]
  );
}

export async function closeWorkingDate(date: string, by: string): Promise<void> {
  await execute(
    `INSERT INTO day_status (day_date, is_open, closed_by, closed_at)
     VALUES (?, 0, ?, NOW())
     ON DUPLICATE KEY UPDATE is_open=0, closed_by=VALUES(closed_by), closed_at=NOW()`,
    [date, by]
  );
}

export async function listDayStatuses(limit = 60): Promise<
  { day_date: string; is_open: number; opened_by: string | null; closed_by: string | null; notes: string | null }[]
> {
  return query(
    `SELECT day_date, is_open, opened_by, closed_by, notes
     FROM day_status
     ORDER BY day_date DESC
     LIMIT ?`,
    [limit]
  );
}
