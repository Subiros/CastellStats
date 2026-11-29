"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { AccountType } from "@/lib/types";

export default function Login() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("casteller");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const name = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(name)) {
      setMessage("El nom d'usuari ha de tenir entre 3 i 20 caràcters: lletres, números o _.");
      return;
    }
    if (password.length < 8) {
      setMessage("La contrasenya ha de tenir com a mínim 8 caràcters.");
      return;
    }

    setBusy(true);
    try {
      const email = `${name}@castellstats.app`;
      if (mode === "signup") {
        const { data: available, error: checkError } = await supabase.rpc("username_available", { requested_name: name });
        if (checkError) throw checkError;
        if (!available) throw new Error("Aquest nom d'usuari ja està ocupat.");
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username: name, account_type: accountType } }
        });
        if (error) throw error;
        setMessage("Compte creat. Si Supabase demana confirmació, revisa el correu associat al compte.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error("Nom d'usuari o contrasenya incorrectes.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No s'ha pogut completar l'operació.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-wrap">
      <div className="auth-card">
        <div className="brand-lockup"><div className="brand-mark">C</div><div><b>CASTELLSTATS</b><span>La comunitat castellera</span></div></div>
        <p className="eyebrow">EL MÓN CASTELLER, CONNECTAT</p>
        <h1>{mode === "login" ? "Benvingut/da!" : "Uneix-te a la pinya"}</h1>
        <p className="muted">{mode === "login" ? "Entra per descobrir què passa a les places." : "Crea el teu perfil i participa en la comunitat."}</p>
        <form onSubmit={submit}>
          <label htmlFor="username">Nom d'usuari</label>
          <input id="username" autoComplete="username" autoCapitalize="none" value={username} onChange={e => setUsername(e.target.value)} placeholder="elmeunom" required />
          <label htmlFor="password">Contrasenya</label>
          <input id="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={e => setPassword(e.target.value)} required />
          {mode === "signup" && <>
            <label htmlFor="accountType">Com vius el món casteller?</label>
            <select id="accountType" value={accountType} onChange={e => setAccountType(e.target.value as AccountType)}>
              <option value="casteller">Soc casteller/a</option>
              <option value="aficionat">Soc aficionat/da</option>
            </select>
          </>}
          <button className="primary-button" disabled={busy}>{busy ? "Un moment…" : mode === "login" ? "Iniciar sessió" : "Crear compte"}</button>
        </form>
        {message && <p className="notice" role="status">{message}</p>}
        <button className="text-button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>
          {mode === "login" ? "Encara no tens compte? Registra't" : "Ja tens compte? Inicia sessió"}
        </button>
        <p className="tiny muted">Les credencials es gestionen amb Supabase Authentication.</p>
      </div>
    </section>
  );
}
