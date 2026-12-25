"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { StudentLayout } from "@/components/StudentLayout";
import type { ChatMessage } from "@/types";
import { ArrowLeft, Send, RefreshCw, Loader2 } from "lucide-react";

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content: "Hi! I'm your AI tutor. Ask me anything about what you're learning — I'll guide you with questions, not just answers. What would you like to explore?",
  timestamp: new Date().toISOString(),
};

export default function TutorPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conceptId] = useState("fraction-division");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text?: string) {
    const msg = text || input.trim();
    if (!msg) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: msg,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/claude", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "tutor", message: msg, conceptId, grade: 7 }),
    });
    const data = await res.json();

    const assistantMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: "assistant",
      content: data.response || "I'm here to help! Can you tell me more about what's confusing?",
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, assistantMsg]);
    setLoading(false);
  }

  function rephraseLast() {
    sendMessage("Can you explain that another way?");
  }

  return (
    <StudentLayout>
      <div className="flex h-[calc(100vh-0px)] flex-col p-6 lg:p-8">
        <div className="mb-4 flex items-center justify-between">
          <Link href="/student/dashboard" className="btn-ghost -ml-2">
            <ArrowLeft size={16} /> Back
          </Link>
          <h1 className="text-xl font-bold text-text">AI Tutor</h1>
          <button onClick={rephraseLast} className="btn-ghost text-sm" disabled={loading}>
            <RefreshCw size={14} /> Explain another way
          </button>
        </div>

        <div className="flex-1 overflow-y-auto rounded-card border border-border bg-surface p-4">
          <div className="mx-auto max-w-2xl space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-card px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-sage text-chalkboard"
                      : "border border-border bg-surface-raised text-text"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-sm text-muted">
                <Loader2 size={14} className="animate-spin" /> Thinking...
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && sendMessage()}
            className="input-field flex-1"
            placeholder="I don't understand why you flip the fraction when dividing..."
            disabled={loading}
          />
          <button onClick={() => sendMessage()} disabled={loading || !input.trim()} className="btn-primary px-4">
            <Send size={18} />
          </button>
        </div>
      </div>
    </StudentLayout>
  );
}
