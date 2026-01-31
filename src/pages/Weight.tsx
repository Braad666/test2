import React, { useEffect, useState } from "react";
import { WeightDB } from "../db";
import type { WeightEntry } from "../types";
import { todayISO, uid } from "../util";

export default function Weight() {
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [kg, setKg] = useState("");
  const [dateISO, setDateISO] = useState(todayISO());
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    const w = await WeightDB.all();
    w.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
    setWeights(w);
  }

  useEffect(() => { load(); }, []);

  const latest = weights[0];

  async function add() {
    setErr(null);
    const num = Number(kg.trim());
    if (!Number.isFinite(num) || num <= 0) return setErr("Enter a valid kg value (e.g. 82.4).");
    const entry: WeightEntry = { id: uid(), dateISO, kg: num };
    await WeightDB.put(entry);
    setKg("");
    setDateISO(todayISO());
    await load();
  }

  async function remove(id: string) {
    await WeightDB.del(id);
    await load();
  }

  return (
    <div className="grid cols-2">
      <div className="card">
        <h2>Add weight (kg)</h2>
        <div className="grid">
          <input value={kg} onChange={e => setKg(e.target.value)} placeholder="kg e.g. 82.4" />
          <input type="date" value={dateISO} onChange={e => setDateISO(e.target.value)} />
          {err && <div style={{ color: "var(--bad)" }}>{err}</div>}
          <button className="primary" onClick={add}>Save</button>
        </div>

        <hr className="sep" />
        <h2>Latest</h2>
        {latest ? (
          <>
            <div className="row"><div>Weight</div><div>{latest.kg.toFixed(1)} kg</div></div>
            <div className="small">Logged on {latest.dateISO}</div>
          </>
        ) : (
          <div className="small">No entries yet.</div>
        )}

        <hr className="sep" />
        <div className="small">Simple list for now. Charts later.</div>
      </div>

      <div className="card">
        <h2>Entries</h2>
        {weights.length === 0 ? (
          <div className="small">Start logging daily.</div>
        ) : (
          <div className="list">
            {weights.map(w => (
              <div key={w.id} className="card" style={{ padding: 12 }}>
                <div className="row">
                  <div>{w.dateISO}</div>
                  <div style={{ fontWeight: 650 }}>{w.kg.toFixed(1)} kg</div>
                </div>
                <button className="danger" onClick={() => remove(w.id)}>Delete</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
