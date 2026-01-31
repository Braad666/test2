import React, { useState } from "react";
import { supabase } from "./supabase";

export default function Auth() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setMsg(null);
    setBusy(true);
    try {
      if (!email.trim() || !password.trim()) {
        setMsg("Enter email + password.");
        return;
      }

      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg("Account created. If prompted, confirm your email, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (e: any) {
      setMsg(e?.message ?? "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 520, margin: "40px auto" }}>
      <h2 style={{ marginBottom: 6 }}>Login</h2>
      <div className="small" style={{ marginBottom: 12 }}>
        This makes your data persist across browsers/devices.
      </div>

      <div className="grid">
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />

        {msg && <div className="small" style={{ color: "var(--bad)" }}>{msg}</div>}

        <button className="primary" onClick={submit} disabled={busy}>
          {busy ? "Working..." : mode === "signup" ? "Create account" : "Sign in"}
        </button>

        <button
          onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
          disabled={busy}
        >
          {mode === "signup" ? "Have an account? Sign in" : "New here? Create account"}
        </button>
      </div>
    </div>
  );
}
