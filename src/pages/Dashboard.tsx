import React, { useEffect, useMemo, useState } from "react";
import { HabitDB, HabitLogDB, SettingsDB, TxnDB, WeightDB } from "../db";
import type { Habit, HabitLog, Txn, WeightEntry } from "../types";
import { dayOfWeek0Sun, formatGBP, startOfMonthISO, todayISO } from "../util";

export default function Dashboard() {
  const [txns, setTxns] = useState<Txn[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [budgetPence, setBudgetPence] = useState(0);

  async function load() {
    const [t, h, l, w, s] = await Promise.all([
      TxnDB.all(),
      HabitDB.all(),
      HabitLogDB.all(),
      WeightDB.all(),
      SettingsDB.get()
    ]);
    setTxns(t);
    setHabits(h);
    setLogs(l);
    setWeights(w);
    setBudgetPence(s.monthlyBudgetPence);
  }

  useEffect(() => { load(); }, []);

  const monthSpent = useMemo(() => {
    const start = startOfMonthISO();
    return txns
      .filter(t => t.dateISO >= start)
      .reduce((sum, t) => sum + t.amountPence, 0);
  }, [txns]);

  const remaining = Math.max(budgetPence - monthSpent, 0);

  const todaysHabits = useMemo(() => {
    const dow = dayOfWeek0Sun();
    return habits.filter(h => h.active && h.daysOfWeek.includes(dow));
  }, [habits]);

  const completedTodaySet = useMemo(() => {
    const iso = todayISO();
    const set = new Set<string>();
    logs.forEach(l => { if (l.dateISO === iso && l.completed) set.add(l.habitId); });
    return set;
  }, [logs]);

  const latestWeight = useMemo(() => {
    const sorted = [...weights].sort((a, b) => b.dateISO.localeCompare(a.dateISO));
    return sorted[0];
  }, [weights]);

  return (
    <div className="grid cols-2">
      <div className="card">
        <h2>Today</h2>
        {todaysHabits.length === 0 ? (
          <div className="small">No habits scheduled today.</div>
        ) : (
          <div className="list">
            {todaysHabits.map(h => (
              <div key={h.id} className="row">
                <div>{h.name}</div>
                <span
                  className="badge"
                  style={{ color: completedTodaySet.has(h.id) ? "var(--good)" : "var(--muted)" }}
                >
                  {completedTodaySet.has(h.id) ? "Done" : "Not yet"}
                </span>
              </div>
            ))}
          </div>
        )}
        <hr className="sep" />
        <button className="primary" onClick={load}>Refresh</button>
      </div>

      <div className="card">
        <h2>Spending (this month)</h2>
        <div className="row"><div>Spent</div><div>{formatGBP(monthSpent)}</div></div>
        <div className="row"><div>Budget</div><div className="small">{formatGBP(budgetPence)}</div></div>
        <div className="row"><div>Remaining</div><div className="small">{formatGBP(remaining)}</div></div>
        <hr className="sep" />

        <h2>Weight</h2>
        {latestWeight ? (
          <>
            <div className="row"><div>Latest</div><div>{latestWeight.kg.toFixed(1)} kg</div></div>
            <div className="small">Logged on {latestWeight.dateISO}</div>
          </>
        ) : (
          <div className="small">No weight entries yet.</div>
        )}
      </div>
    </div>
  );
}
