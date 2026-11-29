"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Castell, Colla, Event } from "@/lib/types";
import CollaDetail from "@/components/CollaDetail";

type ExploreTab = "colles" | "diades" | "castells";
type Follow = { target_type: string; target_id: string };

export default function DataExplorer({ userId }: { userId: string }) {
  const [tab, setTab] = useState<ExploreTab>("colles");
  const [colles, setColles] = useState<Colla[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [castells, setCastells] = useState<Castell[]>([]);
  const [follows, setFollows] = useState<Follow[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [selectedColla, setSelectedColla] = useState<Colla | null>(null);
  const [showCollaForm, setShowCollaForm] = useState(false);
  const [newCollaName, setNewCollaName] = useState("");
  const [newCollaCity, setNewCollaCity] = useState("");
  const [newCollaDescription, setNewCollaDescription] = useState("");

  async function load() {
    setLoading(true);
    const [c, e, k, f] = await Promise.all([
      supabase.from("colles").select("*").order("name"),
      supabase.from("events").select("*").order("event_date", { ascending: false }).limit(60),
      supabase.from("castell_catalog").select("*").order("code"),
      supabase.from("follows").select("target_type,target_id").eq("user_id", userId)
    ]);
    setColles((c.data ?? []) as Colla[]);
    setEvents((e.data ?? []) as Event[]);
    setCastells((k.data ?? []) as Castell[]);
    setFollows((f.data ?? []) as Follow[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, [userId]);

  async function createColla(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const { error } = await supabase.from("colles").insert({
      name: newCollaName.trim(), city: newCollaCity.trim(),
      description: newCollaDescription.trim() || null
    });
    if (error) setMessage(error.message);
    else {
      setMessage("Colla proposada i creada. El teu compte n'és el responsable inicial.");
      setNewCollaName(""); setNewCollaCity(""); setNewCollaDescription("");
      setShowCollaForm(false); await load();
    }
  }

  async function toggleFollow(type: "colla" | "event" | "castell", id: string) {
    const exists = follows.some(f => f.target_type === type && f.target_id === id);
    const result = exists
      ? await supabase.from("follows").delete().eq("user_id", userId).eq("target_type", type).eq("target_id", id)
      : await supabase.from("follows").insert({ user_id: userId, target_type: type, target_id: id });
    if (result.error) setMessage(result.error.message);
    else {
      setFollows(old => exists
        ? old.filter(f => !(f.target_type === type && f.target_id === id))
        : [...old, { target_type: type, target_id: id }]);
      setMessage(exists ? "Seguiment eliminat." : "Ara segueixes aquest element.");
    }
  }

  const filteredColles = colles.filter(c => `${c.name} ${c.city}`.toLowerCase().includes(query.toLowerCase()));
  const filteredEvents = events.filter(e => `${e.name} ${e.city}`.toLowerCase().includes(query.toLowerCase()));
  const filteredCastells = castells.filter(c => `${c.code} ${c.name} ${c.family ?? ""}`.toLowerCase().includes(query.toLowerCase()));

  const isFollowing = (type: string, id: string) => follows.some(f => f.target_type === type && f.target_id === id);
  const followButton = (type: "colla" | "event" | "castell", id: string) => (
    <button className={isFollowing(type, id) ? "follow-button following" : "follow-button"} onClick={() => toggleFollow(type, id)}>
      {isFollowing(type, id) ? "✓ Seguint" : "+ Seguir"}
    </button>
  );

  return <>
    <div className="page-heading"><div><p className="eyebrow">EXPLORA EL MÓN CASTELLER</p><h1>Dades</h1></div></div>
    <div className="segmented">
      {([["colles", "Colles"], ["diades", "Diades"], ["castells", "Castells"]] as const).map(([key, label]) =>
        <button key={key} className={tab === key ? "selected" : ""} onClick={() => setTab(key)}>{label}</button>)}
    </div>
    <input className="search-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Cerca per nom, població o castell…" />
    {message && <p className="inline-message">{message}</p>}
    {loading && <div className="empty-state">Carregant dades…</div>}
    {!loading && tab === "colles" && <>
      <div className="section-intro"><b>{filteredColles.length} colles</b><span>Colles castelleres</span></div>
      {filteredColles.map(c => <article className="data-card" key={c.id}>
        <div className="colla-avatar">{(c.short_name || c.name).slice(0, 2).toUpperCase()}</div>
        <button className="data-card-main data-card-link" onClick={() => setSelectedColla(c)}><h3>{c.name}</h3><p>{c.city}{c.founded_year ? ` · Fundada el ${c.founded_year}` : ""}</p>{c.description && <small>{c.description}</small>}</button>
        {followButton("colla", c.id)}
      </article>)}
      {filteredColles.length === 0 && <div className="empty-state">No hi ha colles que coincideixin amb la cerca.</div>}
    </>}
    {!loading && tab === "diades" && <>
      <div className="section-intro"><b>{filteredEvents.length} diades</b><span>Actuacions i trobades</span></div>
      {filteredEvents.map(e => <article className="event-card" key={e.id}>
        <div className="event-date"><b>{new Date(`${e.event_date}T12:00:00`).getDate()}</b><span>{new Date(`${e.event_date}T12:00:00`).toLocaleDateString("ca-ES", { month: "short" }).toUpperCase()}</span></div>
        <div className="data-card-main"><h3>{e.name}</h3><p>{e.city}{e.venue ? ` · ${e.venue}` : ""}</p><small>{e.status === "official" ? "Dada oficial" : "Proposta pendent de verificació"}</small></div>
        {followButton("event", e.id)}
      </article>)}
      {filteredEvents.length === 0 && <div className="empty-state">Encara no hi ha diades registrades.</div>}
    </>}
    {!loading && tab === "castells" && <>
      <div className="section-intro"><b>{filteredCastells.length} construccions</b><span>Catàleg de castells</span></div>
      <div className="castell-grid">{filteredCastells.map(c => <article className="castell-card" key={c.id}>
        <div><span className="castell-code">{c.code}</span><h3>{c.name}</h3><p>{c.family ?? "Construcció castellera"}</p></div>
        {followButton("castell", c.id)}
      </article>)}</div>
      {filteredCastells.length === 0 && <div className="empty-state">No s'han trobat castells. Executa el catàleg inicial de l'SQL.</div>}
    </>}
  </>;
}
