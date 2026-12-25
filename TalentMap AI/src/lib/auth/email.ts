const from = process.env.RESEND_FROM_EMAIL || "TalentMap <onboarding@resend.dev>";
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
    console.log(`[TalentMap] Email (dev) to ${to}: ${subject}`);
  }
  return { ok: true, dev: !sent };
}

const emailStyles = `
  font-family: 'Inter', sans-serif;
  background: #141414;
  color: #F9F9F9;
  padding: 32px;
  border-radius: 8px;
  border-left: 4px solid #F59E0B;
`;

export async function sendVerificationEmail(email: string, token: string) {
  const link = `${appUrl}/verify-email?token=${token}`;
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#F59E0B;font-family:'Libre Baskerville',serif;">Verify your TalentMap account</h1>
      <p>Welcome to TalentMap AI. Click below to verify your email and start finding the exact candidates your company needs.</p>
      <a href="${link}" style="display:inline-block;background:#F59E0B;color:#141414;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:16px;">Verify Email</a>
      <p style="color:#737373;font-size:12px;margin-top:24px;">Link expires in 24 hours.</p>
    </div>`;

  const result = await sendEmail(email, "Verify your TalentMap account", html);
  if (result.dev) console.log("[TalentMap] Verification link:", link);
  return result;
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const link = `${appUrl}/reset-password?token=${token}`;
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#F59E0B;font-family:'Libre Baskerville',serif;">Reset your password</h1>
      <p>We received a request to reset your TalentMap password.</p>
      <a href="${link}" style="display:inline-block;background:#F59E0B;color:#141414;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:16px;">Reset Password</a>
      <p style="color:#737373;font-size:12px;margin-top:24px;">If you didn't request this, ignore this email.</p>
    </div>`;

  const result = await sendEmail(email, "Reset your TalentMap password", html);
  if (result.dev) console.log("[TalentMap] Reset link:", link);
  return result;
}

export async function sendOutreachEmail(
  to: string,
  subject: string,
  body: string,
  apiKey?: string
): Promise<boolean> {
  const html = `
    <div style="font-family:'Inter',sans-serif;color:#333;line-height:1.6;">
      ${body.split("\n").map((p) => `<p>${p}</p>`).join("")}
    </div>`;
  return sendViaResend(to, subject, html, apiKey);
}
