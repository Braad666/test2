import React, { useEffect, useMemo, useState } from "react";
import { SettingsDB, TxnDB } from "../db";
import type { Txn } from "../types";
import { categories, formatGBP, parsePoundsToPence, startOfMonthISO, todayISO, uid } from "../util";

export default function Spending() {
  const [txns, setTxns] = useState<Txn[]>([]);
  const [budgetPence, setBudgetPence] = useState(0);

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [note, setNote] = useState("");
  const [dateISO, setDateISO] = useState(todayISO());
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    const [t, s] = await Promise.all([TxnDB.all(), SettingsDB.get()]);
    t.sort((a, b) => b.dateISO.localeCompare(a.dateISO));
    setTxns(t);
    setBudgetPence(s.monthlyBudgetPence);
  }

  useEffect(() => { load(); }, []);

  const monthSpent = useMemo(() => {
    const start = startOfMonthISO();
    return txns.filter(t => t.dateISO >= start).reduce((sum, t) => sum + t.amountPence, 0);
  }, [txns]);

  const byCategory = useMemo(() => {
    const start = startOfMonthISO();
    const map = new Map<string, number>();
    txns.filter(t => t.dateISO >= start).forEach(t => {
      map.set(t.category, (map.get(t.category) ?? 0) + t.amountPence);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [txns]);

  async function addTxn() {
    setErr(null);
    const pence = parsePoundsToPence(amount);
    if (!pence) return setErr("Enter a valid amount (e.g. 12.50).");

    const t: Txn = { id: uid(), dateISO, amountPence: pence, category, note: note.trim() };
    await TxnDB.put(t);
    setAmount("");
    setNote("");
    setDateISO(todayISO());
    await load();
  }

  async function remove(id: string) {
    await TxnDB.del(id);
    await load();
  }

  return (
    <div className="grid cols-2">
      <div className="card">
        <h2>Add transaction</h2>
        <div className="grid">
          <input value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount (£) e.g. 12.50" />
          <select value={category} onChange={e => setCategory(e.target.value)}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input value={note} onChange={e => setNote(e.target.value)} placeholder="Note (optional)" />
          <input type="date" value={dateISO} onChange={e => setDateISO(e.target.value)} />
          {err && <div style={{ color: "var(--bad)" }}>{err}</div>}
          <button className="primary" onClick={addTxn}>Save</button>
        </div>

        <hr className="sep" />
        <h2>This month</h2>
        <div className="row"><div>Spent</div><div>{formatGBP(monthSpent)}</div></div>
        <div className="row"><div>Budget</div><div className="small">{formatGBP(budgetPence)}</div></div>

        {byCategory.length > 0 && (
          <>
            <hr className="sep" />
            <h2>By category</h2>
            <div className="list">
              {byCategory.map(([cat, p]) => (
                <div key={cat} className="row">
                  <div>{cat}</div>
                  <div className="small">{formatGBP(p)}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="card">
        <h2>Transactions</h2>
        {txns.length === 0 ? (
          <div className="small">No transactions yet.</div>
        ) : (
          <div className="list">
            {txns.map(t => (
              <div key={t.id} className="card" style={{ padding: 12 }}>
                <div className="row">
                  <div style={{ fontWeight: 650 }}>{t.category}</div>
                  <div>{formatGBP(t.amountPence)}</div>
                </div>
                {t.note && <div className="small">{t.note}</div>}
                <div className="row">
                  <div className="small">{t.dateISO}</div>
                  <button className="danger" style={{ width: "auto" }} onClick={() => remove(t.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
