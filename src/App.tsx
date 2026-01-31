import React, { useEffect, useMemo, useState } from "react";
import Dashboard from "./pages/Dashboard";
import Spending from "./pages/Spending";
import Routine from "./pages/Routine";
import Weight from "./pages/Weight";
import Settings from "./pages/Settings";
import Auth from "./Auth";
import { supabase } from "./supabase";
import type { Session } from "@supabase/supabase-js";

type Tab = "dashboard" | "spending" | "routine" | "weight" | "settings";

export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const page = useMemo(() => {
    switch (tab) {
      case "dashboard": return <Dashboard />;
      case "spending": return <Spending />;
      case "routine": return <Routine />;
      case "weight": return <Weight />;
      case "settings": return <Settings />;
      default: return <Dashboard />;
    }
  }, [tab]);

  if (!session) return <Auth />;

  return (
    <>
      <div className="container">
        <div className="row" style={{ marginBottom: 8 }}>
          <div>
            <h1 style={{ marginBottom: 4 }}>Personal Tracker</h1>
            <div className="small">£ spending · kg weight · cloud-saved</div>
          </div>
          <button
            style={{ width: "auto" }}
            onClick={() => supabase.auth.signOut()}
          >
            Log out
          </button>
        </div>

        <hr className="sep" />
        {page}
      </div>

      <div className="tabs">
        <div className="tabbar">
          <button className={`tabbtn ${tab === "dashboard" ? "active" : ""}`} onClick={() => setTab("dashboard")}>Dashboard</button>
          <button className={`tabbtn ${tab === "spending" ? "active" : ""}`} onClick={() => setTab("spending")}>Spending</button>
          <button className={`tabbtn ${tab === "routine" ? "active" : ""}`} onClick={() => setTab("routine")}>Routine</button>
          <button className={`tabbtn ${tab === "weight" ? "active" : ""}`} onClick={() => setTab("weight")}>Weight</button>
          <button className={`tabbtn ${tab === "settings" ? "active" : ""}`} onClick={() => setTab("settings")}>Settings</button>
        </div>
      </div>
    </>
  );
}
