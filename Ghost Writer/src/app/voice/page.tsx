"use client";

import { useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import { TopBar } from "@/components/Sidebar";
import { MOCK_USER } from "@/lib/mock-data";
import { Mic2, RefreshCw } from "lucide-react";

export default function VoiceProfilePage() {
  const profile = MOCK_USER.voice_profile!;
  const [samples, setSamples] = useState<string[]>([]);
  const [loadingSamples, setLoadingSamples] = useState(false);

  const rhythmData = {
    short: profile.sentence_length === "short punchy" ? 80 : profile.sentence_length === "medium flowing" ? 40 : 15,
    medium: profile.sentence_length === "medium flowing" ? 80 : 35,
    long: profile.sentence_length === "long analytical" ? 80 : 20,
  };

  const handleGenerateSamples = async () => {
    setLoadingSamples(true);
    try {
      const res = await fetch("/api/sample-posts", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setSamples(data.samples);
      }
    } catch {
      setSamples([
        "Here's the thing about leadership — everyone has an opinion, few have receipts.\n\nIn my experience, the best leaders I know share one trait: they ask better questions than they give answers.",
        "Hot take: Your morning routine doesn't matter.\n\nWhat matters is whether you ship something meaningful before noon. Everything else is performance art.",
        "Stop hiring for culture fit.\n\nStart hiring for culture add.\n\nThe teams that look alike think alike. And thinking alike is how you get disrupted.",
      ]);
    } finally {
      setLoadingSamples(false);
    }
  };

  const traits = [
    { label: "Vocabulary", value: profile.vocabulary_complexity },
    { label: "Sentence Rhythm", value: profile.sentence_length },
    { label: "Formality", value: profile.formality_level },
    { label: "Opinion Strength", value: profile.opinion_strength },
    { label: "Emotional Range", value: profile.emotional_range },
  ];

  return (
    <AppLayout>
      <TopBar title="Voice Profile" subtitle="Your writing fingerprint" />

      <div className="p-8">
        <div className="mb-8 flex items-center justify-end">
          <Link href="/onboarding" className="btn-secondary gap-2">
            <RefreshCw size={14} />
            Update my voice
          </Link>
        </div>

        {profile.summary && (
          <div className="card-hover mb-8 rounded-2xl border border-accent/20 bg-accent-soft p-8">
            <p className="font-display text-xl leading-relaxed text-ink">{profile.summary}</p>
          </div>
        )}

        <div className="mb-8 grid gap-6 md:grid-cols-2">
          <div className="stat-card card-hover">
            <h2 className="mb-6 text-sm font-semibold text-ink">Voice Characteristics</h2>
            <div className="space-y-4">
              {traits.map((trait) => (
                <div key={trait.label} className="flex items-center justify-between border-b border-line pb-4 last:border-0">
                  <span className="text-sm text-muted">{trait.label}</span>
                  <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold capitalize text-accent">
                    {trait.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="stat-card card-hover">
            <h2 className="mb-6 text-sm font-semibold text-ink">Sentence Rhythm</h2>
            <div className="space-y-5">
              {[
                { label: "Short & Punchy", value: rhythmData.short },
                { label: "Medium & Flowing", value: rhythmData.medium },
                { label: "Long & Analytical", value: rhythmData.long },
              ].map((bar) => (
                <div key={bar.label}>
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="text-muted">{bar.label}</span>
                    <span className="font-semibold text-accent">{bar.value}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-canvas">
                    <div className="h-2 rounded-full bg-accent transition-all" style={{ width: `${bar.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-2">
          <div className="stat-card card-hover">
            <h2 className="mb-6 text-sm font-semibold text-ink">Rhetorical Devices</h2>
            <div className="flex flex-wrap gap-2">
              {profile.rhetorical_devices.map((device) => (
                <span key={device} className="rounded-full bg-canvas px-3 py-1.5 text-xs font-medium text-ink">
                  {device}
                </span>
              ))}
            </div>
          </div>

          <div className="stat-card card-hover">
            <h2 className="mb-6 text-sm font-semibold text-ink">Signature Phrases</h2>
            <div className="space-y-3">
              {profile.signature_phrases.map((phrase) => (
                <p key={phrase} className="text-sm text-ink">
                  &ldquo;{phrase}&rdquo;
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="stat-card card-hover mb-8">
          <h2 className="mb-6 text-sm font-semibold text-ink">Topics You Write Best About</h2>
          <div className="flex flex-wrap gap-2">
            {profile.expertise_topics.map((topic) => (
              <span key={topic} className="rounded-full border border-accent/30 bg-accent-soft px-4 py-2 text-sm font-medium text-accent">
                {topic}
              </span>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Sample Posts from Your Voice</h2>
            <button className="btn-secondary gap-2" onClick={handleGenerateSamples} disabled={loadingSamples}>
              <Mic2 size={14} />
              {loadingSamples ? "Generating..." : "Generate Samples"}
            </button>
          </div>
          {samples.length > 0 ? (
            <div className="space-y-4">
              {samples.map((sample, i) => (
                <div key={i} className="card-hover rounded-2xl border border-line bg-card p-6">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">{sample}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-card py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft">
                <Mic2 size={24} className="text-accent" />
              </div>
              <p className="text-sm text-muted">Generate sample posts written purely from your voice model</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
