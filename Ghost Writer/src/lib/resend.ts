import { Resend } from "resend";

export const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWeeklyDigest(
  to: string,
  posts: Array<{ title: string; content: string; platform: string }>
) {
  if (!process.env.RESEND_API_KEY) return;

  const postList = posts
    .map(
      (p) => `
      <div style="border: 1px solid #2A2A2A; padding: 16px; margin-bottom: 16px; background: #1A1A1A;">
        <p style="color: #888888; font-size: 12px; text-transform: uppercase;">${p.platform}</p>
        <h3 style="color: #FAFAFA; font-size: 18px;">${p.title}</h3>
        <p style="color: #888888; font-size: 14px;">${p.content.slice(0, 200)}...</p>
      </div>
    `
    )
    .join("");

  await resend.emails.send({
    from: "GhostWriter <digest@ghostwriter.ai>",
    to,
    subject: "Your weekly drafts are ready",
    html: `
      <div style="background: #0D0D0D; padding: 40px; font-family: monospace;">
        <h1 style="color: #F5E642; font-size: 24px;">GW</h1>
        <h2 style="color: #FAFAFA; font-size: 32px;">This week's drafts</h2>
        <p style="color: #888888;">5 posts written in your voice, ready for review.</p>
        ${postList}
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display: inline-block; background: #F5E642; color: #0D0D0D; padding: 12px 24px; text-decoration: none; font-weight: bold;">Review Drafts</a>
      </div>
    `,
  });
}
