const from = process.env.RESEND_FROM_EMAIL || "SupplyMind <onboarding@resend.dev>";
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

async function sendViaResend(to: string, subject: string, html: string, apiKey?: string): Promise<boolean> {
  const key = apiKey || process.env.RESEND_API_KEY;
  if (!key) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function sendEmail(to: string, subject: string, html: string) {
  const sent = await sendViaResend(to, subject, html);
  if (!sent) {
    console.log(`[SupplyMind] Email (dev) to ${to}: ${subject}`);
  }
  return { ok: true, dev: !sent };
}

const emailStyles = `
  font-family: 'Source Code Pro', monospace;
  background: #0B1426;
  color: #C8D8E8;
  padding: 32px;
  border-radius: 6px;
  border-left: 4px solid #39FF14;
`;

export async function sendVerificationEmail(email: string, token: string) {
  const link = `${appUrl}/verify-email?token=${token}`;
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#39FF14;font-family:Rajdhani,sans-serif;">Verify your SupplyMind account</h1>
      <p>Welcome to SupplyMind AI. Click below to verify your email and start monitoring your supply chain.</p>
      <a href="${link}" style="display:inline-block;background:#39FF14;color:#0B1426;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">Verify Email</a>
      <p style="color:#4A6480;font-size:12px;margin-top:24px;">Link expires in 24 hours.</p>
    </div>`;

  const result = await sendEmail(email, "Verify your SupplyMind account", html);
  if (result.dev) console.log("[SupplyMind] Verification link:", link);
  return result;
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const link = `${appUrl}/reset-password?token=${token}`;
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#39FF14;font-family:Rajdhani,sans-serif;">Reset your password</h1>
      <p>We received a request to reset your SupplyMind password.</p>
      <a href="${link}" style="display:inline-block;background:#39FF14;color:#0B1426;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">Reset Password</a>
      <p style="color:#4A6480;font-size:12px;margin-top:24px;">If you didn't request this, ignore this email.</p>
    </div>`;

  const result = await sendEmail(email, "Reset your SupplyMind password", html);
  if (result.dev) console.log("[SupplyMind] Reset link:", link);
  return result;
}

export async function sendDailyBriefingEmail(to: string, date: string, summary: string, criticalCount: number) {
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#39FF14;font-family:Rajdhani,sans-serif;">Supply Risk Briefing — ${date}</h1>
      ${criticalCount > 0 ? `<p style="color:#FF4500;font-weight:bold;">⚠ ${criticalCount} critical alert(s) require attention</p>` : ""}
      <p>${summary}</p>
      <a href="${appUrl}/briefing" style="display:inline-block;background:#39FF14;color:#0B1426;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">View Full Briefing</a>
    </div>`;

  return sendEmail(to, `Supply Risk Briefing — ${date}`, html);
}

export async function sendRiskAlertEmail(to: string, supplierName: string, riskType: string, severity: string) {
  const color = severity === "high" ? "#FF4500" : severity === "medium" ? "#FFB347" : "#39FF14";
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:${color};font-family:Rajdhani,sans-serif;">Risk Alert: ${supplierName}</h1>
      <p><strong>Type:</strong> ${riskType}</p>
      <p><strong>Severity:</strong> ${severity.toUpperCase()}</p>
      <a href="${appUrl}/dashboard" style="display:inline-block;background:#39FF14;color:#0B1426;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">View Dashboard</a>
    </div>`;

  return sendEmail(to, `Risk Alert: ${supplierName} — ${severity.toUpperCase()}`, html);
}
