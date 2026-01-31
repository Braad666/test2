import React, { useEffect, useMemo, useState } from "react";
import { HabitDB, HabitLogDB } from "../db";
import type { Habit, HabitLog } from "../types";
import { dayOfWeek0Sun, todayISO, uid } from "../util";

const dowLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Routine() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);

  const [name, setName] = useState("");
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]); // Mon-Fri

  async function load() {
    const [h, l] = await Promise.all([HabitDB.all(), HabitLogDB.all()]);
    h.sort((a, b) => a.name.localeCompare(b.name));
    setHabits(h);
    setLogs(l);
  }

  useEffect(() => { load(); }, []);

  const today = todayISO();
  const todaysHabits = useMemo(() => {
    const dow = dayOfWeek0Sun();
    return habits.filter(h => h.active && h.daysOfWeek.includes(dow));
  }, [habits]);

  function completedToday(habitId: string) {
    return logs.some(l => l.dateISO === today && l.habitId === habitId && l.completed);
  }

  async function toggle(habitId: string) {
    const existing = logs.find(l => l.dateISO === today && l.habitId === habitId);
    if (existing) {
      const updated: HabitLog = { ...existing, completed: !existing.completed };
      await HabitLogDB.put(updated);
    } else {
      await HabitLogDB.put({ id: uid(), dateISO: today, habitId, completed: true });
    }
    await load();
  }

  async function addHabit() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const h: Habit = { id: uid(), name: trimmed, daysOfWeek: [...days].sort(), active: true };
    await HabitDB.put(h);
    setName("");
    await load();
  }

  async function removeHabit(id: string) {
    await HabitDB.del(id);
    await load();
  }

  async function toggleActive(h: Habit) {
    await HabitDB.put({ ...h, active: !h.active });
    await load();
  }

  function toggleDay(d: number) {
    setDays(prev => (prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]));
  }

  return (
    <div className="grid cols-2">
      <div className="card">
        <h2>Today</h2>
        {todaysHabits.length === 0 ? (
          <div className="small">No habits scheduled today.</div>
        ) : (
          <div className="list">
            {todaysHabits.map(h => (
              <button
                key={h.id}
                className={completedToday(h.id) ? "primary" : ""}
                onClick={() => toggle(h.id)}
              >
                {completedToday(h.id) ? "✅ " : "⬜️ "}
                {h.name}
              </button>
            ))}
          </div>
        )}
        <hr className="sep" />
        <button onClick={load}>Refresh</button>
      </div>

      <div className="card">
        <h2>Add habit</h2>
        <div className="grid">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Habit name (e.g. Gym)" />
          <div className="grid cols-3">
            {dowLabels.map((label, idx) => (
              <button
                key={label}
                className={days.includes(idx) ? "primary" : ""}
                onClick={() => toggleDay(idx)}
              >
                {label}
              </button>
            ))}
          </div>
          <button className="primary" onClick={addHabit}>Save habit</button>
        </div>

        <hr className="sep" />
        <h2>All habits</h2>
        {habits.length === 0 ? (
          <div className="small">Create your first habit.</div>
        ) : (
          <div className="list">
            {habits.map(h => (
              <div key={h.id} className="card" style={{ padding: 12 }}>
                <div className="row">
                  <div style={{ fontWeight: 650 }}>{h.name}</div>
                  <span className="badge">{h.active ? "Active" : "Paused"}</span>
                </div>
                <div className="small">{h.daysOfWeek.map(d => dowLabels[d]).join(", ")}</div>
                <div className="row">
                  <button style={{ width: "auto" }} onClick={() => toggleActive(h)}>
                    {h.active ? "Pause" : "Activate"}
                  </button>
                  <button className="danger" style={{ width: "auto" }} onClick={() => removeHabit(h.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
