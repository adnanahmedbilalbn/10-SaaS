const from = process.env.RESEND_FROM_EMAIL || "LexiCraft <onboarding@resend.dev>";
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
    console.log(`[LexiCraft] Email (dev) to ${to}: ${subject}`);
  }
  return { ok: true, dev: !sent };
}

const emailStyles = `
  font-family: 'Georgia', serif;
  background: #1C1C1C;
  color: #F0E6D3;
  padding: 32px;
  border-radius: 8px;
  border-left: 4px solid #C9A84C;
`;

export async function sendVerificationEmail(email: string, token: string) {
  const link = `${appUrl}/verify-email?token=${token}`;
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#C9A84C;font-family:Georgia,serif;">Verify your LexiCraft account</h1>
      <p>Welcome to LexiCraft AI. Click below to verify your email and access your legal document vault.</p>
      <a href="${link}" style="display:inline-block;background:#C9A84C;color:#1C1C1C;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">Verify Email</a>
      <p style="color:#8A7A60;font-size:12px;margin-top:24px;">Link expires in 24 hours.</p>
    </div>`;

  const result = await sendEmail(email, "Verify your LexiCraft account", html);
  if (result.dev) console.log("[LexiCraft] Verification link:", link);
  return result;
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const link = `${appUrl}/reset-password?token=${token}`;
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#C9A84C;font-family:Georgia,serif;">Reset your password</h1>
      <p>We received a request to reset your LexiCraft password.</p>
      <a href="${link}" style="display:inline-block;background:#C9A84C;color:#1C1C1C;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">Reset Password</a>
      <p style="color:#8A7A60;font-size:12px;margin-top:24px;">If you didn't request this, ignore this email.</p>
    </div>`;

  const result = await sendEmail(email, "Reset your LexiCraft password", html);
  if (result.dev) console.log("[LexiCraft] Reset link:", link);
  return result;
}

export async function sendDocumentSignedEmail(to: string, documentName: string) {
  const html = `
    <div style="${emailStyles}">
      <h1 style="color:#C9A84C;font-family:Georgia,serif;">Document Signed</h1>
      <p>Your document <strong>${documentName}</strong> has been fully executed and is available in your vault.</p>
      <a href="${appUrl}/vault" style="display:inline-block;background:#C9A84C;color:#1C1C1C;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:16px;">View Vault</a>
    </div>`;

  return sendEmail(to, `Document signed: ${documentName}`, html);
}
