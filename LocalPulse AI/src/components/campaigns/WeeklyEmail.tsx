import { Mail, Check } from "lucide-react";

export function WeeklyEmail() {
  return (
    <div className="business-card">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-card bg-amber/10">
          <Mail className="h-5 w-5 text-amber" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-text">Weekly Performance Email</h2>
          <p className="mt-1 text-sm text-muted">
            Auto-sent every Monday via Resend with reviews, content, rankings, and action items.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-card border border-border bg-dusk p-4">
        <p className="text-xs font-semibold uppercase text-muted">Next email preview — Monday, Jun 23</p>
        <ul className="mt-3 space-y-2">
          {[
            "7 reviews received this week (avg 4.1★)",
            "3 posts published across Facebook & Instagram",
            "Google ranking for \"Italian restaurant Portland\" dropped to #6",
            "Rainy-day delivery campaign drove 47 SMS clicks",
            "Action: Update menu photos (competitor alert)",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-text">
              <Check size={14} className="mt-0.5 shrink-0 text-amber" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-3 text-xs text-muted">
        Sent to maria@bellasbistro.com · Powered by Resend
      </p>
    </div>
  );
}
