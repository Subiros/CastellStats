"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/types";
import Feed from "@/components/Feed";
import DataExplorer from "@/components/DataExplorer";
import Publish from "@/components/Publish";
import Ranking from "@/components/Ranking";
import ProfilePage from "@/components/Profile";

type Tab = "home" | "data" | "publish" | "ranking" | "profile";

const tabs: { id: Tab; icon: string; label: string }[] = [
  { id: "home", icon: "⌂", label: "Inici" },
  { id: "data", icon: "▦", label: "Dades" },
  { id: "publish", icon: "+", label: "Publicar" },
  { id: "ranking", icon: "♜", label: "Rànquing" },
  { id: "profile", icon: "◉", label: "Perfil" }
];

export default function App({ session }: { session: Session }) {
  const [tab, setTab] = useState<Tab>("home");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const loadProfile = useCallback(async () => {
    const { data, error } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
    if (error) setProfileError(error.message);
    else {
      setProfile(data as Profile);
      setProfileError("");
    }
  }, [session.user.id]);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  async function signOut() {
    await supabase.auth.signOut();
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand-lockup compact"><div className="brand-mark">C</div><div><b>CASTELLSTATS</b><span>La comunitat castellera</span></div></div>
      <div className="topbar-user"><span className="online-indicator" />{profile?.username ? `@${profile.username}` : "El teu espai"}</div>
    </header>
    {profileError && <div className="notice">{profileError}. Comprova que has executat el nou schema.sql.</div>}
    <div className="app-content">
      {tab === "home" && <Feed refreshKey={refreshKey} userId={session.user.id} />}
      {tab === "data" && <DataExplorer userId={session.user.id} />}
      {tab === "publish" && profile && <Publish userId={session.user.id} accountType={profile.account_type} onPublished={() => { setRefreshKey(v => v + 1); }} />}
      {tab === "ranking" && <Ranking />}
      {tab === "profile" && <ProfilePage userId={session.user.id} profile={profile} onProfileChanged={loadProfile} onSignOut={signOut} />}
      {!profile && !profileError && <div className="empty-state">Preparant el teu perfil…</div>}
    </div>
    <nav className="bottom-nav" aria-label="Navegació principal">
      {tabs.map(item => <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)} aria-current={tab === item.id ? "page" : undefined}>
        <span className="nav-icon">{item.icon}</span><span>{item.label}</span>
      </button>)}
    </nav>
  </div>;
}
