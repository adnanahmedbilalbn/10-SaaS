import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getCompanyProfile, updateInvestorEmail, updateInvestorStatus, getEffectiveApiKey } from "@/lib/db";
import { sendOutreachEmail } from "@/lib/auth/email";

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { investorId, email } = await request.json();
  const profile = await getCompanyProfile(user.id);
  const investor = profile.investors.find((i) => i.id === investorId);
  if (!investor) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const emailBody = email || investor.generated_email;
  if (!emailBody) return NextResponse.json({ error: "No email content" }, { status: 400 });

  await updateInvestorEmail(user.id, investorId, investor.email || "", emailBody);

  const resendKey = await getEffectiveApiKey(user.id, "resend_api_key");
  const to = investor.email || user.email;

  if (resendKey && investor.email) {
    await sendOutreachEmail(
      to,
      `Fundraising intro — ${profile.intake?.company_name || "Startup"}`,
      emailBody,
      resendKey
    );
  }

  await updateInvestorStatus(user.id, investorId, "emailed");
  return NextResponse.json({ sent: true, dev: !resendKey || !investor.email });
}
