const from = process.env.RESEND_FROM_EMAIL || "ReviewIQ <onboarding@resend.dev>";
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
    console.log(`[ReviewIQ] Email (dev) to ${to}: ${subject}`);
  }
  return { ok: true, dev: !sent };
}

const emailStyles = `
  font-family: 'Nunito Sans', sans-serif;
  background: #050F1A;
  color: #E8F0F8;
  padding: 32px;
  border-radius: 8px;
  border-left: 4px solid #FF6B6B;
`;

export async function sendVerificationEmail(email: string, token: string) {
  const link = `${appUrl}/verify-email?token=${token}`;
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#FF6B6B;">Verify your ReviewIQ account</h1>
      <p>Welcome to ReviewIQ AI. Click below to verify your email and start turning reviews into product roadmaps.</p>
      <a href="${link}" style="display:inline-block;background:#FF6B6B;color:#050F1A;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:16px;">Verify Email</a>
      <p style="color:#5A7A9A;font-size:12px;margin-top:24px;">Link expires in 24 hours.</p>
    </div>`;

  const result = await sendEmail(email, "Verify your ReviewIQ account", html);
  if (result.dev) console.log("[ReviewIQ] Verification link:", link);
  return result;
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const link = `${appUrl}/reset-password?token=${token}`;
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#FF6B6B;">Reset your password</h1>
      <p>We received a request to reset your ReviewIQ password.</p>
      <a href="${link}" style="display:inline-block;background:#FF6B6B;color:#050F1A;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:16px;">Reset Password</a>
      <p style="color:#5A7A9A;font-size:12px;margin-top:24px;">If you didn't request this, ignore this email.</p>
    </div>`;

  const result = await sendEmail(email, "Reset your ReviewIQ password", html);
  if (result.dev) console.log("[ReviewIQ] Reset link:", link);
  return result;
}

export async function sendWeeklyDigestEmail(to: string, date: string, summary: string, topTopics: string[]) {
  const topicsHtml = topTopics.map((t) => `<li style="margin:4px 0;">${t}</li>`).join("");
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#FF6B6B;">Weekly Digest — ${date}</h1>
      <p>${summary}</p>
      <h3 style="color:#4ECDC4;margin-top:20px;">Top Topics This Week</h3>
      <ul style="color:#E8F0F8;">${topicsHtml}</ul>
      <a href="${appUrl}/dashboard" style="display:inline-block;background:#FF6B6B;color:#050F1A;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:16px;">View Dashboard</a>
    </div>`;

  return sendEmail(to, `ReviewIQ Weekly Digest — ${date}`, html);
}
