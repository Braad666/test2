export const categories = ["Groceries", "Eating Out", "Transport", "Bills", "Shopping", "Other"];

export function uid() {
  // CRA supports modern browsers; fallback just in case
  // @ts-ignore
  return crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
}

export function todayISO(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function dayOfWeek0Sun(date = new Date()) {
  return date.getDay(); // 0..6
}

export function startOfMonthISO(date = new Date()) {
  const d = new Date(date);
  d.setDate(1);
  return todayISO(d);
}

export function parsePoundsToPence(input: string): number | null {
  const cleaned = input.replace("£", "").trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num * 100);
}

export function formatGBP(pence: number) {
  const pounds = pence / 100;
  return pounds.toLocaleString("en-GB", { style: "currency", currency: "GBP" });
}
