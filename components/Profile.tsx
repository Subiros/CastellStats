"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";

type ParticipationRow = {
  id: string;
  role: string;
  created_at: string;
  events: { name: string; event_date: string; city: string } | null;
  castell_catalog: { code: string; name: string } | null;
};

export default function ProfilePage({ userId, profile, onProfileChanged, onSignOut }: {
  userId: string;
  profile: Profile | null;
  onProfileChanged: () => void;
  onSignOut: () => void;
}) {
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [participations, setParticipations] = useState<ParticipationRow[]>([]);
  const [stats, setStats] = useState({ participations: 0, events: 0, castells: 0 });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setBio(profile?.bio ?? "");
  }, [profile]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("participations")
        .select("id,role,created_at,events(name,event_date,city),castell_catalog(code,name)")
        .eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
      const rows = (data ?? []) as unknown as ParticipationRow[];
      setParticipations(rows);
      setStats({
        participations: rows.length,
        events: new Set(rows.map(r => r.events?.name).filter(Boolean)).size,
        castells: new Set(rows.map(r => r.castell_catalog?.code).filter(Boolean)).size
      });
    })();
  }, [userId]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage("");
    const { error } = await supabase.from("profiles").update({
      full_name: fullName.trim() || null,
      bio: bio.trim() || null
    }).eq("id", userId);
    setBusy(false);
    setMessage(error ? error.message : "Perfil actualitzat.");
    if (!error) onProfileChanged();
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">EL TEU ESPAI</p><h1>Perfil</h1></div></div>
    <section className="profile-hero">
      <div className="profile-avatar">{(profile?.username ?? "?").slice(0, 1).toUpperCase()}</div>
      <h2>{profile?.full_name || `@${profile?.username ?? "usuari"}`}</h2>
      <p>@{profile?.username} · {profile?.account_type === "casteller" ? "Casteller/a" : "Aficionat/da"}</p>
      {profile?.bio && <p className="profile-bio">{profile.bio}</p>}
    </section>
    {profile?.account_type === "casteller" && <div className="stats-grid">
      <div className="stat-card"><b>{stats.participations}</b><span>Participacions</span></div>
      <div className="stat-card"><b>{stats.events}</b><span>Diades</span></div>
      <div className="stat-card"><b>{stats.castells}</b><span>Castells diferents</span></div>
    </div>}
    <form className="form-card" onSubmit={saveProfile}>
      <h3>Editar perfil social</h3>
      <label htmlFor="fullName">Nom visible</label><input id="fullName" value={fullName} onChange={e => setFullName(e.target.value)} maxLength={80} />
      <label htmlFor="bio">Biografia</label><textarea id="bio" rows={3} maxLength={240} value={bio} onChange={e => setBio(e.target.value)} placeholder="Explica una mica qui ets…" />
      <button className="secondary-button" disabled={busy}>{busy ? "Desant…" : "Desar canvis"}</button>
      {message && <p className="notice">{message}</p>}
    </form>
    {profile?.account_type === "casteller" && <section className="content-section">
      <div className="section-title"><h2>El meu historial</h2><span>{participations.length} registres</span></div>
      {participations.length === 0 && <div className="empty-state">Quan registris participacions, les trobaràs aquí.</div>}
      {participations.map(p => <article className="history-row" key={p.id}>
        <div className="history-symbol">✳</div><div><b>{p.castell_catalog?.code ?? "Castell"} · {p.castell_catalog?.name ?? "Participació"}</b>
          <p>{p.events?.name ?? "Diada"} · {p.events?.city ?? ""}</p>
          <small>{p.events?.event_date ? new Date(`${p.events.event_date}T12:00:00`).toLocaleDateString("ca-ES") : ""} · {p.role}</small>
        </div>
      </article>)}
    </section>}
    <button className="signout-button" onClick={onSignOut}>Tancar sessió</button>
  </>;
}
