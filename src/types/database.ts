export type TransactionType = "debit" | "credit";

export interface Transaction {
  id: number;
  bill_name: string;
  member_name: string;
  branch: string;
  amount: number;
  invoice_amount: number;
  courier_charge: number;
  transaction_type: TransactionType;
  transaction_date: string;
  transaction_time: string | null;
  notes: string | null;
  is_deleted: boolean;
  is_ticked: boolean;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MemberCoin {
  id: number;
  member_name: string;
  branch: string;
  coin_date: string;
  today_payment: number;
  old_payment: number;
  total_payment: number;
  coin_balance: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: number;
  name: string;
  phone: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DailyNote {
  id: number;
  note_date: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface DayStatus {
  day_date: string;
  is_open: boolean;
  opened_by: string | null;
  closed_by: string | null;
  opened_at: string | null;
  closed_at: string | null;
  notes: string | null;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  is_admin: boolean;
  is_active: boolean;
}

export interface DashboardTotals {
  debit: number;
  credit: number;
  net: number;
  coins: number;
  billsCount: number;
  coinsCount: number;
}
