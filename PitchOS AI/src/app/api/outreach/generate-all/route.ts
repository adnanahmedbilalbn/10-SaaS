import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getCompanyProfile, saveInvestors } from "@/lib/db";
import { generateColdEmail } from "@/lib/claude";

export async function POST() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const user = auth.user;

  const profile = await getCompanyProfile(user.id);
  if (!profile.intake) {
    return NextResponse.json({ error: "Complete intake first" }, { status: 400 });
  }

  const updated = await Promise.all(
    profile.investors.map(async (investor) => {
      if (investor.generated_email) return investor;

      let email = await generateColdEmail(
        user.id,
        user.full_name,
        profile.intake!.company_name,
        profile.intake!.one_liner,
        investor
      );

      if (!email) {
        email = `${investor.name.split(" ")[0]} — Your work at ${investor.fund} on ${investor.recent_investments[0] || "enterprise investments"} caught my attention. We're building ${profile.intake!.one_liner} and see strong thesis alignment. ${profile.intake!.traction?.slice(0, 100)}. Would value 15 minutes. — ${user.full_name}`;
      }

      return {
        ...investor,
        generated_email: email,
        follow_up_day7: `Following up on my note about ${profile.intake!.company_name}. Happy to share our deck or connect you with a customer reference.`,
        follow_up_day14: `Last note — we're closing our ${profile.intake!.stage} round in Q3 and would love ${investor.fund}'s perspective. Either way, appreciate your time.`,
      };
    })
  );

  await saveInvestors(user.id, updated);
  return NextResponse.json({ investors: updated });
}
