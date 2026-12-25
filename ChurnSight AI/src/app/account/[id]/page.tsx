"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";
import type { Account, ActivityEvent } from "@/types";
import { formatCurrency } from "@/lib/mock-data";
import { SimpleLineChart } from "@/components/landing/Animations";
import { Mail, RefreshCw, ArrowLeft } from "lucide-react";

const riskTrend = [
  { label: "Jun 1", value: 45 },
  { label: "Jun 5", value: 52 },
  { label: "Jun 10", value: 61 },
  { label: "Jun 15", value: 72 },
  { label: "Jun 20", value: 89 },
];

const eventColors: Record<ActivityEvent["type"], string> = {
  login: "#FFB347",
  feature: "#FF4500",
  support: "#CC3700",
  email: "#9A6040",
  payment: "#FFB347",
  alert: "#FF4500",
};

export default function AccountDetailPage({ params }: { params: { id: string } }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [email, setEmail] = useState({ subject: "", body: "" });
  const [activities, setActivities] = useState<ActivityEvent[]>([]);

  useEffect(() => {
    fetch(`/api/accounts/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.account) {
          setAccount(d.account);
          setActivities(d.activities || []);
        }
      });
  }, [params.id]);

  async function generateEmail() {
    if (!account) return;
    const res = await fetch(`/api/generate-email/${account.id}`, { method: "POST" });
    const data = await res.json();
    setEmail({ subject: data.subject, body: data.body });
  }

  if (!account) return null;

  return (
    <AppLayout>
      <div className="p-6">
        <Link href="/dashboard" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-accent">
          <ArrowLeft size={14} /> Back to dashboard
        </Link>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr_300px]">
          <div className="space-y-4">
            <div className="card p-6">
              <h1 className="text-xl font-bold text-ink">{account.company}</h1>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted">MRR</span><span className="font-mono text-ink">{formatCurrency(account.mrr)}</span></div>
                <div className="flex justify-between"><span className="text-muted">Plan</span><span className="text-ink">{account.plan}</span></div>
                <div className="flex justify-between"><span className="text-muted">Contract end</span><span className="font-mono text-ink">{account.contract_end_date}</span></div>
                <div className="flex justify-between"><span className="text-muted">Active users</span><span className="font-mono text-ink">{account.active_users}/{account.total_users}</span></div>
              </div>
            </div>

            <div className="card flex flex-col items-center p-6">
              <div
                className="relative flex h-32 w-32 items-center justify-center rounded-full border-4"
                style={{ borderColor: account.risk_score >= 70 ? "#FF4500" : account.risk_score >= 50 ? "#CC3700" : "#FFB347" }}
              >
                <div className="text-center">
                  <div className="font-mono text-3xl font-bold text-ink">{account.health_score}</div>
                  <div className="text-xs text-muted">Health</div>
                </div>
              </div>
              <div className="mt-2 font-mono text-sm text-accent">{account.risk_score}% churn risk</div>
            </div>

            <div className="card p-4">
              <h3 className="mb-3 text-sm font-semibold text-ink">Risk trend (30d)</h3>
              <SimpleLineChart data={riskTrend} height={120} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="card p-6">
              <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                Why this account is at risk
              </h2>
              <ul className="space-y-3">
                {(account.diagnosis || [
                  `Feature usage dropped significantly in the last 21 days`,
                  `${account.open_tickets} support tickets in 14 days`,
                  `Active users: ${account.active_users}/${account.total_users} (${Math.round((1 - account.active_users / account.total_users) * 100)}% drop)`,
                  `Last login: ${account.days_since_login} days ago`,
                ]).map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm text-ink">
                    <span className="text-accent">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Recommended outreach
                </h2>
                <button onClick={generateEmail} className="btn-ghost gap-1 text-xs">
                  <RefreshCw size={12} /> Regenerate
                </button>
              </div>
              {!email.subject ? (
                <button onClick={generateEmail} className="btn-primary w-full gap-2">
                  <Mail size={14} /> Generate personalized email
                </button>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted">Subject</label>
                    <input className="input-field mt-1" value={email.subject} onChange={(e) => setEmail({ ...email, subject: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-muted">Body</label>
                    <textarea className="input-field mt-1 min-h-[200px] font-sans" value={email.body} onChange={(e) => setEmail({ ...email, body: e.target.value })} />
                  </div>
                  <button className="btn-primary w-full">Send email</button>
                </div>
              )}
            </div>
          </div>

          <div className="card p-4">
            <h3 className="mb-4 text-sm font-semibold text-ink">Activity timeline</h3>
            <div className="space-y-4">
              {activities.map((event) => (
                <div key={event.id} className="relative border-l-2 pl-4" style={{ borderColor: eventColors[event.type] }}>
                  <div className="text-sm font-medium text-ink">{event.title}</div>
                  <div className="text-xs text-muted">{event.description}</div>
                  <div className="font-mono text-[10px] text-muted">{new Date(event.timestamp).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
