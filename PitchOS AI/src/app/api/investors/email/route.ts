import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getCompanyProfile, updateInvestorEmail } from "@/lib/db";
import { generateColdEmail } from "@/lib/claude";

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const { investorId } = await request.json();
  const profile = await getCompanyProfile(user.id);
  const investor = profile.investors.find((i) => i.id === investorId);
  if (!investor || !profile.intake) {
    return NextResponse.json({ error: "Investor not found" }, { status: 404 });
  }

  let email = await generateColdEmail(
    user.id,
    user.full_name,
    profile.intake.company_name,
    profile.intake.one_liner,
    investor
  );

  if (!email) {
    email = `${investor.name.split(" ")[0]} — Your thesis on ${investor.public_statements[0]?.slice(0, 50) || "enterprise SaaS"} resonated with what we're building at ${profile.intake.company_name}. After seeing your investment in ${investor.recent_investments[0] || "similar companies"}, I noticed strong alignment with our ${profile.intake.stage} round. We're at ${profile.intake.traction?.slice(0, 80) || "early traction"}. Would love 15 minutes to share how we're approaching this differently. — ${user.full_name}`;
  }

  await updateInvestorEmail(user.id, investorId, "", email);
  return NextResponse.json({ email });
}
