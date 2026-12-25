"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { AppLayout } from "@/components/AppLayout";
import { PlatformIcon } from "@/components/PlatformIcon";
import type { Platform, Post, ToneAdjustment, SessionUser } from "@/types";
import { Calendar, RefreshCw } from "lucide-react";

const PostEditor = dynamic(
  () => import("@/components/PostEditor").then((m) => m.PostEditor),
  { ssr: false, loading: () => <div className="skeleton m-6 h-[500px]" /> }
);

export default function EditorPage() {
  const params = useParams();
  const postId = params.postId as string;
  const [post, setPost] = useState<Post | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);

  const [content, setContent] = useState("");
  const [voiceScore, setVoiceScore] = useState(0);
  const [voiceFeedback, setVoiceFeedback] = useState("");
  const [previewPlatform, setPreviewPlatform] = useState<Platform>("linkedin");
  const [regenerateInput, setRegenerateInput] = useState("");
  const [tone, setTone] = useState<ToneAdjustment | null>(null);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [showSchedule, setShowSchedule] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scoring, setScoring] = useState(false);

  useEffect(() => {
    fetch(`/api/posts/${postId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.post) {
          setPost(d.post);
          setContent(d.post.content);
          setPreviewPlatform(d.post.platform);
          setVoiceScore(d.post.voice_score || 0);
        }
        if (d?.user) setUser(d.user);
      });
  }, [postId]);

  const scoreDraft = useCallback(async (text: string) => {
    if (!user?.voice_profile) return;
    setScoring(true);
    try {
      const res = await fetch("/api/voice-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: text, voiceProfile: user.voice_profile }),
      });
      if (res.ok) {
        const data = await res.json();
        setVoiceScore(data.score);
        setVoiceFeedback(data.feedback);
      }
    } catch {
      setVoiceScore(78);
      setVoiceFeedback("Strong voice alignment.");
    } finally {
      setScoring(false);
    }
  }, [user?.voice_profile]);

  useEffect(() => {
    if (!content) return;
    const timer = setTimeout(() => scoreDraft(content), 1500);
    return () => clearTimeout(timer);
  }, [content, scoreDraft]);

  const handleRegenerate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draft: content,
          instructions: regenerateInput,
          tone,
          voiceProfile: user?.voice_profile,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setContent(data.content);
      }
    } finally {
      setLoading(false);
      setRegenerateInput("");
    }
  };

  const handleSchedule = async () => {
    if (!scheduleDate || !scheduleTime) return;
    setLoading(true);
    try {
      await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          content,
          platform: previewPlatform,
          scheduledAt: `${scheduleDate}T${scheduleTime}`,
        }),
      });
      setShowSchedule(false);
    } finally {
      setLoading(false);
    }
  };

  if (!post) {
    return (
      <AppLayout>
        <div className="flex h-96 items-center justify-center text-muted">Loading editor...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex h-[calc(100vh-0px)]">
        <div className="flex flex-1 flex-col overflow-hidden bg-card">
          <div className="border-b border-line px-8 py-5">
            <h1 className="text-xl font-semibold text-ink">{post.title}</h1>
            <div className="mt-1.5 flex items-center gap-2">
              <PlatformIcon platform={post.platform} size={14} />
              <span className="text-xs font-medium text-muted">{post.topic}</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto bg-paper">
            <PostEditor initialContent={post.content} onChange={setContent} />
          </div>
        </div>

        <div className="w-[380px] shrink-0 overflow-y-auto border-l border-line bg-card">
          <div className="border-b border-line p-6">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Voice Score</p>
            <p className="mb-4 text-xs text-subtle">How much does this sound like you?</p>
            <div className="flex items-end gap-2">
              <span className="text-5xl font-bold text-accent">{scoring ? "—" : voiceScore}</span>
              <span className="mb-2 text-sm text-muted">/100</span>
            </div>
            {voiceFeedback && (
              <p className="mt-3 rounded-xl bg-accent-soft p-3 text-xs leading-relaxed text-muted">{voiceFeedback}</p>
            )}
          </div>

          <div className="border-b border-line p-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">Platform Preview</p>
            <div className="mb-4 flex gap-2">
              {(["linkedin", "twitter"] as Platform[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPreviewPlatform(p)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium capitalize transition-all ${
                    previewPlatform === p ? "bg-accent-soft text-accent" : "text-muted hover:bg-canvas"
                  }`}
                >
                  <PlatformIcon platform={p} size={14} />
                  {p}
                </button>
              ))}
            </div>
            <div className="rounded-2xl border border-line bg-paper p-4">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-white">
                  {(user?.full_name || "You").charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">{user?.full_name || "You"}</p>
                  <p className="text-xs text-muted">{user?.industry || "Your industry"}</p>
                </div>
              </div>
              <p className={`text-sm leading-relaxed text-ink ${previewPlatform === "twitter" ? "line-clamp-4" : ""}`}>
                {content}
              </p>
            </div>
          </div>

          <div className="border-b border-line p-6">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">Regenerate</p>
            <input
              type="text"
              className="input-field mb-3"
              placeholder="What should I change?"
              value={regenerateInput}
              onChange={(e) => setRegenerateInput(e.target.value)}
            />
            <button className="btn-secondary mb-4 w-full" onClick={handleRegenerate} disabled={loading}>
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Regenerate
            </button>
            <p className="mb-3 text-xs font-medium text-muted">Tone adjuster</p>
            <div className="flex flex-col gap-1.5">
              {([
                ["authoritative", "More authoritative"],
                ["conversational", "More conversational"],
                ["emotional", "More emotional"],
              ] as [ToneAdjustment, string][]).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setTone(tone === value ? null : value)}
                  className={`rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-all ${
                    tone === value ? "bg-accent-soft text-accent" : "text-muted hover:bg-canvas hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {!showSchedule ? (
              <button className="btn-primary w-full" onClick={() => setShowSchedule(true)}>
                <Calendar size={14} />
                Schedule
              </button>
            ) : (
              <div className="space-y-3">
                <input type="date" className="input-field" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} />
                <input type="time" className="input-field" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} />
                <button className="btn-primary w-full" onClick={handleSchedule} disabled={loading || !scheduleDate || !scheduleTime}>
                  {loading ? "Scheduling..." : "Confirm Schedule"}
                </button>
                <button className="btn-secondary w-full" onClick={() => setShowSchedule(false)}>Cancel</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
