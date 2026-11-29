"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Analytics } from "@vercel/analytics/next";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import App from "@/components/App";
import Login from "@/components/Login";

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!supabaseConfigured) {
      setReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => subscription.subscription.unsubscribe();
  }, []);

  if (!ready) return <main className="loading-screen">Carregant Castellstats…</main>;
  if (!supabaseConfigured) {
    return <main><section className="auth-card">
      <div className="brand-mark">C</div><h1>Falta connectar Supabase</h1>
      <p className="muted">Crea un fitxer <code>.env.local</code> amb les dues variables de <code>.env.example</code> i reinicia el servidor.</p>
    </section><Analytics /></main>;
  }
  return <main>{session ? <App session={session} /> : <Login />}<Analytics /></main>;
}
