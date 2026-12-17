/** FlyBook app constants — ported from PHP config.php */

export const APP_PAGES = {
  bills: "Daily Bills",
  coins: "Daily Coins",
  members: "Members",
  notes: "Daily Notes",
  denomination: "Denomination",
  flyncnd: "FLYNCND",
  abou10k: "ABOVE 10K",
  dayopen: "Day Open",
  reports: "Reports",
  users: "Users",
  backup: "Backup",
  branches: "Branches",
} as const;

export type AppPage = keyof typeof APP_PAGES;

export type PagePerm = { view: boolean; edit: boolean; delete: boolean };

export function defaultFullPerms(): Record<AppPage, PagePerm> {
  const p = {} as Record<AppPage, PagePerm>;
  for (const page of Object.keys(APP_PAGES) as AppPage[]) {
    p[page] = { view: true, edit: true, delete: true };
  }
  return p;
}

export const SESSION_COOKIE = "flybook_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export const DENOM_NOTES = [
  { key: "n1000", label: "1000", value: 1000 },
  { key: "n500", label: "500", value: 500 },
  { key: "n200", label: "200", value: 200 },
  { key: "n100", label: "100", value: 100 },
  { key: "n50", label: "50", value: 50 },
  { key: "n20", label: "20", value: 20 },
  { key: "n10", label: "10", value: 10 },
  { key: "n5", label: "5", value: 5 },
] as const;

export const DENOM_COINS = [
  { key: "c1", label: "1", value: 1 },
  { key: "c050", label: "0.50", value: 0.5 },
  { key: "c025", label: "0.25", value: 0.25 },
  { key: "c010", label: "0.10", value: 0.1 },
  { key: "c005", label: "0.05", value: 0.05 },
] as const;
