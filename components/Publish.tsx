"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Castell, Colla, Event } from "@/lib/types";

export default function Publish({ userId, accountType, onPublished }: {
  userId: string;
  accountType: "casteller" | "aficionat";
  onPublished: () => void;
}) {
  const [mode, setMode] = useState<"post" | "event" | "participation">("post");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [castells, setCastells] = useState<Castell[]>([]);
  const [colles, setColles] = useState<Colla[]>([]);
  const [organizerCollaId, setOrganizerCollaId] = useState("");
  const [eventId, setEventId] = useState("");
  const [castellId, setCastellId] = useState("");
  const [role, setRole] = useState("pinya");
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [city, setCity] = useState("");
  const [venue, setVenue] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([
      supabase.from("events").select("*").order("event_date", { ascending: false }).limit(100),
      supabase.from("castell_catalog").select("*").order("code"),
      supabase.from("colles").select("*").order("name")
    ]).then(([e, c, col]) => {
      const eventRows = (e.data ?? []) as Event[];
      const castellRows = (c.data ?? []) as Castell[];
      setColles((col.data ?? []) as Colla[]);
      setEvents(eventRows);
      setCastells(castellRows);
      if (eventRows[0]) setEventId(eventRows[0].id);
      if (castellRows[0]) setCastellId(castellRows[0].id);
    });
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "post") {
        if (!body.trim() && !file) throw new Error("Escriu un text o selecciona una fotografia.");
        const { data: post, error } = await supabase.from("posts")
          .insert({ user_id: userId, body: body.trim() })
          .select("id").single();
        if (error) throw error;
        if (file && post) {
          const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
          const path = `${userId}/${crypto.randomUUID()}.${ext}`;
          const { error: uploadError } = await supabase.storage.from("casteller-media").upload(path, file, { upsert: false });
          if (uploadError) throw uploadError;
          const { error: mediaError } = await supabase.from("post_media").insert({ post_id: post.id, media_path: path, media_type: file.type.startsWith("video/") ? "video" : "image" });
          if (mediaError) throw mediaError;
        }
      } else if (mode === "event") {
        if (!eventName.trim() || !eventDate || !city.trim()) throw new Error("Omple el nom, la data i la població de la diada.");
        const { error } = await supabase.from("events").insert({
          name: eventName.trim(), event_date: eventDate, city: city.trim(),
          venue: venue.trim() || null, organizer_colla_id: organizerCollaId || null, created_by: userId, status: "pending"
        });
        if (error) throw error;
      } else {
        if (accountType !== "casteller") throw new Error("Només els perfils de casteller poden registrar participacions personals.");
        if (!eventId || !castellId) throw new Error("Selecciona una diada i un castell.");
        const { error } = await supabase.from("participations").insert({
          user_id: userId, event_id: eventId, castell_id: castellId, role
        });
        if (error) throw error;
      }
      setMessage(mode === "event" ? "Diada enviada. Queda pendent de verificació." : mode === "participation" ? "Participació registrada al teu historial." : "Publicació compartida!");
      setBody("");
      setFile(null);
      setEventName(""); setEventDate(""); setCity(""); setVenue(""); setOrganizerCollaId("");
      onPublished();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No s'ha pogut desar el contingut.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">COMPARTEIX LA TEVA EXPERIÈNCIA</p><h1>Publicar</h1></div></div>
    <div className="segmented publish-tabs">
      <button className={mode === "post" ? "selected" : ""} onClick={() => setMode("post")}>Publicació</button>
      <button className={mode === "event" ? "selected" : ""} onClick={() => setMode("event")}>Diada</button>
      {accountType === "casteller" && <button className={mode === "participation" ? "selected" : ""} onClick={() => setMode("participation")}>Participació</button>}
    </div>
    <form className="form-card" onSubmit={submit}>
      {mode === "post" && <>
        <label htmlFor="postBody">Què vols compartir amb la comunitat?</label>
        <textarea id="postBody" rows={5} maxLength={2000} value={body} onChange={e => setBody(e.target.value)} placeholder="Explica una experiència, una diada o un moment especial…" />
        <label htmlFor="postFile">Fotografia o vídeo (opcional)</label>
        <input id="postFile" type="file" accept="image/*,video/*" onChange={e => setFile(e.target.files?.[0] ?? null)} />
        {file && <p className="muted small">{file.name}</p>}
      </>}
      {mode === "event" && <>
        <div className="info-strip">Les noves diades queden pendents de verificació abans de formar part de les estadístiques oficials.</div>
        <label htmlFor="eventName">Nom de la diada *</label><input id="eventName" value={eventName} onChange={e => setEventName(e.target.value)} placeholder="Diada de la plaça…" required />
        <label htmlFor="eventDate">Data *</label><input id="eventDate" type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} required />
        <label htmlFor="city">Població *</label><input id="city" value={city} onChange={e => setCity(e.target.value)} placeholder="Vilafranca del Penedès" required />
        <label htmlFor="venue">Lloc (opcional)</label><input id="venue" value={venue} onChange={e => setVenue(e.target.value)} placeholder="Plaça de la Vila" />
        <label htmlFor="organizerColla">Colla organitzadora (opcional)</label><select id="organizerColla" value={organizerCollaId} onChange={e => setOrganizerCollaId(e.target.value)}>
          <option value="">No especificada</option>{colles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </>}
      {mode === "participation" && <>
        <div className="info-strip">Aquesta dada quedarà al teu historial personal. No modificarà les estadístiques oficials de la colla.</div>
        <label htmlFor="eventSelect">Diada *</label><select id="eventSelect" value={eventId} onChange={e => setEventId(e.target.value)} required>
          <option value="">Selecciona una diada</option>{events.map(e => <option key={e.id} value={e.id}>{e.name} · {new Date(`${e.event_date}T12:00:00`).toLocaleDateString("ca-ES")}</option>)}
        </select>
        <label htmlFor="castellSelect">Castell *</label><select id="castellSelect" value={castellId} onChange={e => setCastellId(e.target.value)} required>
          <option value="">Selecciona un castell</option>{castells.map(c => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}
        </select>
        <label htmlFor="role">Posició o participació</label><select id="role" value={role} onChange={e => setRole(e.target.value)}>
          <option value="pinya">Pinya</option><option value="folre">Folre</option><option value="manilles">Manilles</option><option value="tronc">Tronc</option><option value="pom_de_dalt">Pom de dalt</option><option value="altres">Altres</option>
        </select>
        {events.length === 0 || castells.length === 0 ? <p className="muted small">Cal que hi hagi diades i castells al catàleg abans de registrar una participació.</p> : null}
      </>}
      <button className="primary-button" disabled={busy}>{busy ? "Desant…" : mode === "post" ? "Compartir publicació" : mode === "event" ? "Proposar diada" : "Registrar participació"}</button>
      {message && <p className="notice" role="status">{message}</p>}
    </form>
  </>;
}
