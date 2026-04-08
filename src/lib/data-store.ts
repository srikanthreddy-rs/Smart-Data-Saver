export interface DayEntry {
  date: string; // YYYY-MM-DD
  limit: number; // in MB
  used: number; // in MB
  unused: number; // in MB
  rolledOver: number; // accumulated from previous days
}

export interface AppState {
  dailyLimit: number; // in MB
  entries: DayEntry[];
  currentDay: number; // index simulating current day
  monthlyPlanMB: number; // total monthly plan in MB (0 = not set)
  billingStartDay: number; // 1–31
}

const STORAGE_KEY = "data-saver-app";

const defaultState: AppState = {
  dailyLimit: 1500, // 1.5GB default
  entries: [],
  currentDay: 0,
  monthlyPlanMB: 0,
  billingStartDay: 1,
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { ...defaultState };
}

export function saveState(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function formatMB(mb: number): string {
  if (mb >= 1000) return `${(mb / 1000).toFixed(2)} GB`;
  return `${mb.toFixed(0)} MB`;
}

export function getTotalSaved(entries: DayEntry[]): number {
  return entries.reduce((acc, e) => acc + e.unused, 0);
}

export function getAccumulatedBalance(entries: DayEntry[]): number {
  if (entries.length === 0) return 0;
  const last = entries[entries.length - 1];
  return last.rolledOver + last.unused;
}

export function generateDateLabel(dayIndex: number): string {
  const d = new Date();
  d.setDate(d.getDate() - dayIndex);
  return d.toISOString().split("T")[0];
}

export function getBillingCycleDates(billingStartDay: number): { start: Date; end: Date } {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  let start: Date;
  if (now.getDate() >= billingStartDay) {
    start = new Date(year, month, billingStartDay);
  } else {
    start = new Date(year, month - 1, billingStartDay);
  }

  const end = new Date(start.getFullYear(), start.getMonth() + 1, billingStartDay);
  return { start, end };
}

export function getTotalUsedThisCycle(entries: DayEntry[], billingStartDay: number): number {
  const { start, end } = getBillingCycleDates(billingStartDay);
  const startStr = start.toISOString().split("T")[0];
  const endStr = end.toISOString().split("T")[0];
  return entries
    .filter((e) => e.date >= startStr && e.date < endStr)
    .reduce((acc, e) => acc + e.used, 0);
}

export function getDaysLeftInCycle(billingStartDay: number): number {
  const { end } = getBillingCycleDates(billingStartDay);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = end.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getDaysElapsedInCycle(billingStartDay: number): number {
  const { start } = getBillingCycleDates(billingStartDay);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = now.getTime() - start.getTime();
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
