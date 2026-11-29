"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Row = { colla_id: string; colla_name: string; season: number; official_castells: number; descarregats: number; carregats: number };

export default function Ranking() {
  const [rows, setRows] = useState<Row[]>([]);
  const [season, setSeason] = useState(String(new Date().getFullYear()));
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data, error } = await supabase.from("colla_season_stats").select("*")
        .eq("season", Number(season)).order("official_castells", { ascending: false });
      setRows((data ?? []) as Row[]);
      setMessage(error ? "No s'han pogut carregar les estadístiques. Comprova que has executat l'SQL nou." : "");
      setLoading(false);
    })();
  }, [season]);

  return <>
    <div className="page-heading"><div><p className="eyebrow">DADES VERIFICADES</p><h1>Rànquing</h1></div></div>
    <div className="info-strip">Aquest rànquing només compta castells marcats com a oficials. Les participacions personals no hi intervenen.</div>
    <label htmlFor="season">Temporada</label>
    <select id="season" className="season-select" value={season} onChange={e => setSeason(e.target.value)}>
      {Array.from({ length: 8 }, (_, i) => new Date().getFullYear() - i).map(y => <option key={y} value={y}>{y}</option>)}
    </select>
    {loading && <div className="empty-state">Calculant classificació…</div>}
    {message && <p className="notice">{message}</p>}
    {!loading && !message && rows.length === 0 && <div className="empty-state"><div className="empty-icon">🏆</div><h3>La temporada tot just comença</h3><p>Quan hi hagi actuacions verificades, apareixeran les classificacions.</p></div>}
    <div className="ranking-list">{rows.map((r, index) => <article className="ranking-row" key={`${r.colla_id}-${r.season}`}>
      <div className={`rank-number ${index < 3 ? "top-rank" : ""}`}>{index + 1}</div>
      <div className="ranking-name"><b>{r.colla_name}</b><span>{r.descarregats} descarregats · {r.carregats} carregats</span></div>
      <div className="ranking-score"><b>{r.official_castells}</b><span>castells</span></div>
    </article>)}</div>
  </>;
}
