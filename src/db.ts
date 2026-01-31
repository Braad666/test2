import { supabase } from "./supabase";
import type { Txn, Habit, HabitLog, WeightEntry, Settings } from "./types";

function mustUserId() {
  const userId = supabase.auth.getUser().then(r => r.data.user?.id ?? null);
  return userId;
}

async function getUserIdOrThrow(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  const id = data.user?.id;
  if (!id) throw new Error("Not logged in.");
  return id;
}

// Spending
export const TxnDB = {
  async all(): Promise<Txn[]> {
    const userId = await getUserIdOrThrow();
    const { data, error } = await supabase
      .from("transactions")
      .select("id, date, amount_pence, category, note")
      .eq("user_id", userId)
      .order("date", { ascending: false });

    if (error) throw error;

    return (data ?? []).map((r: any) => ({
      id: r.id,
      dateISO: r.date,
      amountPence: r.amount_pence,
      category: r.category,
      note: r.note ?? ""
    }));
  },

  async put(t: Txn) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("transactions")
      .upsert({
        id: t.id,
        user_id: userId,
        date: t.dateISO,
        amount_pence: t.amountPence,
        category: t.category,
        note: t.note ?? ""
      });

    if (error) throw error;
  },

  async del(id: string) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  }
};

// Routine
export const HabitDB = {
  async all(): Promise<Habit[]> {
    const userId = await getUserIdOrThrow();
    const { data, error } = await supabase
      .from("habits")
      .select("id, name, days_of_week, active")
      .eq("user_id", userId)
      .order("name", { ascending: true });

    if (error) throw error;

    return (data ?? []).map((r: any) => ({
      id: r.id,
      name: r.name,
      daysOfWeek: r.days_of_week ?? [],
      active: !!r.active
    }));
  },

  async put(h: Habit) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("habits")
      .upsert({
        id: h.id,
        user_id: userId,
        name: h.name,
        days_of_week: h.daysOfWeek,
        active: h.active
      });

    if (error) throw error;
  },

  async del(id: string) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  }
};

export const HabitLogDB = {
  async all(): Promise<HabitLog[]> {
    const userId = await getUserIdOrThrow();
    const { data, error } = await supabase
      .from("habit_logs")
      .select("id, habit_id, date, completed")
      .eq("user_id", userId)
      .order("date", { ascending: false });

    if (error) throw error;

    return (data ?? []).map((r: any) => ({
      id: r.id,
      habitId: r.habit_id,
      dateISO: r.date,
      completed: !!r.completed
    }));
  },

  async put(l: HabitLog) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("habit_logs")
      .upsert({
        id: l.id,
        user_id: userId,
        habit_id: l.habitId,
        date: l.dateISO,
        completed: l.completed
      });

    if (error) throw error;
  },

  async del(id: string) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("habit_logs")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  },

  async clear() {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("habit_logs")
      .delete()
      .eq("user_id", userId);

    if (error) throw error;
  }
};

// Weight
export const WeightDB = {
  async all(): Promise<WeightEntry[]> {
    const userId = await getUserIdOrThrow();
    const { data, error } = await supabase
      .from("weights")
      .select("id, date, kg")
      .eq("user_id", userId)
      .order("date", { ascending: false });

    if (error) throw error;

    return (data ?? []).map((r: any) => ({
      id: r.id,
      dateISO: r.date,
      kg: Number(r.kg)
    }));
  },

  async put(w: WeightEntry) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("weights")
      .upsert({
        id: w.id,
        user_id: userId,
        date: w.dateISO,
        kg: w.kg
      });

    if (error) throw error;
  },

  async del(id: string) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("weights")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  }
};

// Settings
const SETTINGS_ID = "settings";
export const SettingsDB = {
  async get(): Promise<Settings> {
    const userId = await getUserIdOrThrow();

    const { data, error } = await supabase
      .from("settings")
      .select("user_id, monthly_budget_pence")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      // Create default settings row
      const fresh = { user_id: userId, monthly_budget_pence: 0 };
      const { error: upErr } = await supabase.from("settings").upsert(fresh);
      if (upErr) throw upErr;

      return { id: SETTINGS_ID, monthlyBudgetPence: 0 };
    }

    return {
      id: SETTINGS_ID,
      monthlyBudgetPence: data.monthly_budget_pence ?? 0
    };
  },

  async put(s: Settings) {
    const userId = await getUserIdOrThrow();
    const { error } = await supabase
      .from("settings")
      .upsert({
        user_id: userId,
        monthly_budget_pence: s.monthlyBudgetPence,
        updated_at: new Date().toISOString()
      });

    if (error) throw error;
  }
};

// Export / Import
export async function exportAll() {
  const [txns, habits, habitLogs, weights, settings] = await Promise.all([
    TxnDB.all(),
    HabitDB.all(),
    HabitLogDB.all(),
    WeightDB.all(),
    SettingsDB.get()
  ]);
  return { txns, habits, habitLogs, weights, settings, exportedAtISO: new Date().toISOString() };
}

export async function importAll(payload: any) {
  // Simple import: insert rows via upsert
  const txns: Txn[] = payload?.txns ?? [];
  const habits: Habit[] = payload?.habits ?? [];
  const logs: HabitLog[] = payload?.habitLogs ?? [];
  const weights: WeightEntry[] = payload?.weights ?? [];
  const settings: Settings | undefined = payload?.settings;

  for (const t of txns) await TxnDB.put(t);
  for (const h of habits) await HabitDB.put(h);
  for (const l of logs) await HabitLogDB.put(l);
  for (const w of weights) await WeightDB.put(w);
  if (settings) await SettingsDB.put(settings);
}
