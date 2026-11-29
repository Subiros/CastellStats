"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Colla, Event } from "@/lib/types";

type OfficialCastell = {
  id: string;
  result: string;
  events: { name: string; event_date: string } | null;
  castell_catalog: { code: string; name: string } | null;
};

export default function CollaDetail({ colla, userId, onBack }: { colla: Colla; userId: string; onBack: () => void }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [castells, setCastells] = useState<OfficialCastell[]>([]);
  const [membership, setMembership] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      const [e, c, m] = await Promise.all([
        supabase.from("events").select("*").eq("organizer_colla_id", colla.id).order("event_date", { ascending: false }),
        supabase.from("event_castells").select("id,result,events(name,event_date),castell_catalog(code,name)").eq("colla_id", colla.id).eq("is_official", true).order("created_at", { ascending: false }).limit(50),
        supabase.from("colla_memberships").select("id").eq("colla_id", colla.id).eq("user_id", userId).maybeSingle()
      ]);
      setEvents((e.data ?? []) as Event[]);
      setCastells((c.data ?? []) as unknown as OfficialCastell[]);
      setMembership(Boolean(m.data));
    })();
  }, [colla.id, userId]);

  async function join() {
    const { error } = await supabase.from("colla_memberships").insert({ colla_id: colla.id, user_id: userId, role: "member", status: "pending" });
    setMessage(error ? error.message : "Sol·licitud enviada a la colla.");
    if (!error) setMembership(true);
  }

  return <>
    <button className="back-button" onClick={onBack}>← Tornar a Dades</button>
    <section className="colla-profile-hero">
      <div className="colla-avatar large">{(colla.short_name || colla.name).slice(0, 2).toUpperCase()}</div>
      <p className="eyebrow">PÀGINA DE COLLA</p><h1>{colla.name}</h1><p>{colla.city}{colla.founded_year ? ` · Des de ${colla.founded_year}` : ""}</p>
      {colla.description && <p>{colla.description}</p>}
      <button className="secondary-button" onClick={join} disabled={membership}>{membership ? "Sol·licitud / membre registrat" : "Sol·licitar formar-ne part"}</button>
      {message && <p className="notice">{message}</p>}
    </section>
    <div className="section-title"><h2>Actuacions</h2><span>{events.length}</span></div>
    {events.length === 0 && <div className="empty-state">Aquesta colla encara no té actuacions vinculades.</div>}
    {events.map(e => <article className="history-row" key={e.id}>
      <div className="history-symbol">✳</div><div><b>{e.name}</b><p>{e.city} · {new Date(`${e.event_date}T12:00:00`).toLocaleDateString("ca-ES")}</p><small>{e.status === "official" ? "Actuació oficial" : "Pendent de verificació"}</small></div>
    </article>)}
    <div className="section-title"><h2>Castells oficials</h2><span>{castells.length}</span></div>
    {castells.length === 0 && <div className="empty-state">Encara no hi ha castells oficials registrats.</div>}
    {castells.map(c => <article className="history-row" key={c.id}>
      <div className="history-symbol">🏅</div><div><b>{c.castell_catalog?.code} · {c.castell_catalog?.name}</b><p>{c.events?.name}</p><small>{c.result}</small></div>
    </article>)}
  </>;
}
