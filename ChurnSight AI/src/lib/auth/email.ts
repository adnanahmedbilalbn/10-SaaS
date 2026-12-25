const from = process.env.RESEND_FROM_EMAIL || "ChurnSight <onboarding@resend.dev>";
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

async function sendViaResend(to: string, subject: string, html: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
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
    console.log(`[ChurnSight] Email (dev) to ${to}: ${subject}`);
  }
  return { ok: true, dev: !sent };
}

export async function sendVerificationEmail(email: string, token: string) {
  const link = `${appUrl}/verify-email?token=${token}`;
  const html = `
    <div style="font-family:Inter,sans-serif;background:#1A0A00;color:#FFE5D0;padding:32px;border-radius:8px;">
      <h1 style="color:#FF4500;">Verify your ChurnSight account</h1>
      <p>Click the button below to verify your email and start predicting churn.</p>
      <a href="${link}" style="display:inline-block;background:#FF4500;color:#1A0A00;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">Verify Email</a>
      <p style="color:#9A6040;font-size:12px;margin-top:24px;">Link expires in 24 hours.</p>
    </div>`;

  const result = await sendEmail(email, "Verify your ChurnSight account", html);
  if (result.dev) console.log("[ChurnSight] Verification link:", link);
  return result;
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const link = `${appUrl}/reset-password?token=${token}`;
  const html = `
    <div style="font-family:Inter,sans-serif;background:#1A0A00;color:#FFE5D0;padding:32px;border-radius:8px;">
      <h1 style="color:#FF4500;">Reset your password</h1>
      <p>We received a request to reset your ChurnSight password.</p>
      <a href="${link}" style="display:inline-block;background:#FF4500;color:#1A0A00;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">Reset Password</a>
      <p style="color:#9A6040;font-size:12px;margin-top:24px;">If you didn't request this, ignore this email.</p>
    </div>`;

  const result = await sendEmail(email, "Reset your ChurnSight password", html);
  if (result.dev) console.log("[ChurnSight] Reset link:", link);
  return result;
}

export async function sendTeamAlertEmail(to: string, subject: string, body: string) {
  const html = `
    <div style="font-family:Inter,sans-serif;background:#1A0A00;color:#FFE5D0;padding:32px;border-radius:8px;">
      <h2 style="color:#FF4500;">${subject}</h2>
      <p>${body}</p>
    </div>`;

  return sendEmail(to, `[ChurnSight] ${subject}`, html);
}
