"use client";

import { useEffect, useState } from "react";
import type { SmsCampaign } from "@/types";
import { MessageSquare, Send, Upload } from "lucide-react";

export function SmsCampaigns() {
  const [campaigns, setCampaigns] = useState<SmsCampaign[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [smsText, setSmsText] = useState(
    "Rainy in Portland? Bella's delivers! Free delivery on $35+ orders today. bellasbistro.com/delivery Reply STOP to opt out"
  );

  useEffect(() => {
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then((data) => {
        if (data.sms_campaigns) setCampaigns(data.sms_campaigns);
      })
      .catch(() => setCampaigns([]));
  }, []);

  return (
    <div className="business-card">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-text">SMS Campaigns</h2>
          <p className="mt-1 text-sm text-muted">Twilio-powered SMS with AI-written messages</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary py-2 text-xs">
          <MessageSquare size={12} /> New Campaign
        </button>
      </div>

      {showCreate && (
        <div className="mt-4 rounded-card border border-border bg-dusk p-4">
          <button className="btn-secondary mb-3 py-2 text-xs">
            <Upload size={12} /> Upload Customer Phone List
          </button>
          <textarea
            className="input-field min-h-[80px] text-xs"
            value={smsText}
            onChange={(e) => setSmsText(e.target.value)}
            maxLength={160}
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10px] text-muted">{smsText.length}/160 chars · Opt-out included</span>
            <div className="flex gap-2">
              <button className="btn-secondary py-1.5 text-xs">Schedule</button>
              <button className="btn-primary py-1.5 text-xs">
                <Send size={12} /> Send Now
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 space-y-3">
        {campaigns.map((campaign) => (
          <div key={campaign.id} className="rounded-card border border-border bg-dusk p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text">{campaign.name}</h3>
              <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                campaign.status === "sent" ? "bg-amber/15 text-amber" : "bg-border text-muted"
              }`}>
                {campaign.status}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted">{campaign.message}</p>
            {campaign.status === "sent" && (
              <div className="mt-3 flex gap-6 text-xs">
                <span className="text-muted">Sent: <strong className="text-text">{campaign.sent}</strong></span>
                <span className="text-muted">Delivered: <strong className="text-text">{campaign.delivered}</strong></span>
                <span className="text-amber">Clicked: <strong>{campaign.clicked}</strong></span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
