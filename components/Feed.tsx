"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Post } from "@/lib/types";

type FeedPost = Post & {
  profiles?: { username: string } | null;
  post_media?: { media_path: string; media_type: "image" | "video" }[];
  reactions?: { user_id: string; reaction: string }[];
  comments?: { id: string; user_id: string; body: string; created_at: string; profiles?: { username: string } | null }[];
};

function timeAgo(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "ara mateix";
  if (minutes < 60) return `fa ${minutes} min`;
  if (minutes < 1440) return `fa ${Math.floor(minutes / 60)} h`;
  return new Date(value).toLocaleDateString("ca-ES");
}

export default function Feed({ refreshKey, userId }: { refreshKey: number; userId: string }) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [busyPost, setBusyPost] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from("posts")
      .select("id,user_id,body,created_at,profiles(username),post_media(media_path,media_type),reactions(user_id,reaction),comments(id,user_id,body,created_at,profiles(username))")
      .order("created_at", { ascending: false })
      .limit(50);
    if (queryError) setError(queryError.message);
    else { setPosts((data ?? []) as unknown as FeedPost[]); setError(""); }
    setLoading(false);
  }

  useEffect(() => { load(); }, [refreshKey]);

  async function toggleLike(post: FeedPost) {
    const mine = post.reactions?.some(r => r.user_id === userId && r.reaction === "like");
    setBusyPost(post.id);
    const result = mine
      ? await supabase.from("reactions").delete().eq("post_id", post.id).eq("user_id", userId).eq("reaction", "like")
      : await supabase.from("reactions").insert({ post_id: post.id, user_id: userId, reaction: "like" });
    if (result.error) setError(result.error.message);
    else await load();
    setBusyPost(null);
  }

  async function addComment(postId: string) {
    const body = (commentDrafts[postId] ?? "").trim();
    if (!body) return;
    setBusyPost(postId);
    const { error: insertError } = await supabase.from("comments").insert({ post_id: postId, user_id: userId, body });
    if (insertError) setError(insertError.message);
    else {
      setCommentDrafts(old => ({ ...old, [postId]: "" }));
      await load();
    }
    setBusyPost(null);
  }

  return <>
    <div className="page-heading"><div><p className="eyebrow">LA COMUNITAT EN MOVIMENT</p><h1>Inici</h1></div><span className="live-dot">● Comunitat</span></div>
    {loading && <div className="empty-state">Carregant publicacions…</div>}
    {error && <div className="notice">Hi ha hagut un problema: {error}</div>}
    {!loading && !error && posts.length === 0 && <div className="empty-state"><div className="empty-icon">✳</div><h3>La plaça és teva</h3><p>Encara no hi ha publicacions. Comparteix la primera experiència castellera!</p></div>}
    {posts.map(post => {
      const media = post.post_media?.[0];
      const mediaUrl = media ? supabase.storage.from("casteller-media").getPublicUrl(media.media_path).data.publicUrl : null;
      const liked = post.reactions?.some(r => r.user_id === userId && r.reaction === "like") ?? false;
      return <article className="post-card" key={post.id}>
        <div className="post-author"><div className="avatar">{(post.profiles?.username ?? "?").slice(0, 1).toUpperCase()}</div><div><b>@{post.profiles?.username ?? "casteller"}</b><span>{timeAgo(post.created_at)}</span></div></div>
        {post.body && <p className="post-body">{post.body}</p>}
        {mediaUrl && (media?.media_type === "video"
          ? <video className="post-image" src={mediaUrl} controls playsInline />
          : <img className="post-image" src={mediaUrl} alt="Imatge d'una publicació castellera" />)}
        <div className="social-actions">
          <button className={liked ? "social-action liked" : "social-action"} onClick={() => toggleLike(post)} disabled={busyPost === post.id}>♥ {post.reactions?.filter(r => r.reaction === "like").length ?? 0}</button>
          <span className="social-count">{post.comments?.length ?? 0} comentaris</span>
        </div>
        {post.comments?.slice(-3).map(comment => <div className="comment-row" key={comment.id}><b>@{comment.profiles?.username ?? "usuari"}</b><span>{comment.body}</span></div>)}
        <div className="comment-compose"><input value={commentDrafts[post.id] ?? ""} onChange={e => setCommentDrafts(old => ({ ...old, [post.id]: e.target.value }))} placeholder="Escriu un comentari…" maxLength={500} /><button onClick={() => addComment(post.id)} disabled={busyPost === post.id || !(commentDrafts[post.id] ?? "").trim()}>Enviar</button></div>
      </article>;
    })}
  </>;
}
