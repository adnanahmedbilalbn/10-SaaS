import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getUserAccount, getUserApiKeys } from "@/lib/db";
import { generateOutreachEmail } from "@/lib/ai/outreach";

export async function POST(
  _request: Request,
  { params }: { params: { accountId: string } }
) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const account = await getUserAccount(auth.user.id, params.accountId);
  if (!account) return NextResponse.json({ error: "Account not found" }, { status: 404 });

  const keys = await getUserApiKeys(auth.user.id);
  const generated = await generateOutreachEmail(account, auth.user, keys.anthropic_key);

  return NextResponse.json({
    subject: generated.subject,
    body: generated.body,
    account_id: account.id,
    source: generated.source,
  });
}
