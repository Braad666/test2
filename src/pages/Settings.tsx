import React, { useEffect, useState } from "react";
import { exportAll, importAll, SettingsDB } from "../db";
import { formatGBP, parsePoundsToPence } from "../util";

export default function Settings() {
  const [budgetText, setBudgetText] = useState("");
  const [currentBudgetPence, setCurrentBudgetPence] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const s = await SettingsDB.get();
    setCurrentBudgetPence(s.monthlyBudgetPence);
    setBudgetText(s.monthlyBudgetPence ? String((s.monthlyBudgetPence / 100).toFixed(0)) : "");
  }

  useEffect(() => { load(); }, []);

  async function saveBudget() {
    const pence = budgetText.trim() ? parsePoundsToPence(budgetText) : 0;
    if (pence === null) {
      setMsg("Invalid budget amount.");
      return;
    }
    const s = await SettingsDB.get();
    s.monthlyBudgetPence = pence;
    await SettingsDB.put(s);
    setMsg("Saved.");
    await load();
  }

  async function exportJSON() {
    const data = await exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `personal-tracker-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJSON(file: File | null) {
    if (!file) return;
    const text = await file.text();
    const parsed = JSON.parse(text);
    await importAll(parsed);
    setMsg("Imported.");
    await load();
  }

  return (
    <div className="grid cols-2">
      <div className="card">
        <h2>Monthly budget (£)</h2>
        <div className="grid">
          <input value={budgetText} onChange={e => setBudgetText(e.target.value)} placeholder="e.g. 600" />
          <button className="primary" onClick={saveBudget}>Save budget</button>
          <div className="small">Current: {formatGBP(currentBudgetPence)}</div>
          {msg && <div className="small">{msg}</div>}
        </div>
      </div>

      <div className="card">
        <h2>Backup</h2>
        <div className="grid">
          <button onClick={exportJSON}>Export JSON</button>
          <label className="small">Import JSON (overwrites your local data)</label>
          <input
            type="file"
            accept="application/json"
            onChange={e => importJSON(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>
    </div>
  );
}
