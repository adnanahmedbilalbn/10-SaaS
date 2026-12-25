import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { consumeAuthToken } from "@/lib/auth/tokens";
import { getLocalUserByEmail, verifyLocalEmail } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth/session";

function sessionFromEmail(email: string) {
  const user = getLocalUserByEmail(email);
  if (!user) return null;
  const { password_hash, api_keys, searches, candidates, outreach, ...session } = user;
  void password_hash;
  void api_keys;
  void searches;
  void candidates;
  void outreach;
  return { ...session, email_verified: true };
}

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json({
      message: "Email verification is handled via the link sent to your inbox",
      redirect: "/login",
    });
  }

  try {
    const { token } = await request.json();
    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 });
    }

    const email = consumeAuthToken(token, "verify");
    if (!email) {
      return NextResponse.json({ error: "Invalid or expired verification link" }, { status: 400 });
    }

    verifyLocalEmail(email);
    const user = sessionFromEmail(email);
    if (user) await setSessionCookie(user);

    return NextResponse.json({ message: "Email verified", redirect: "/dashboard", user });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET(request: Request) {
  if (isSupabaseConfigured()) {
    return NextResponse.json({
      message: "Use the verification link from your email",
      redirect: "/login",
    });
  }

  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Token is required" }, { status: 400 });
  }

  const email = consumeAuthToken(token, "verify");
  if (!email) {
    return NextResponse.json({ error: "Invalid or expired verification link" }, { status: 400 });
  }

  verifyLocalEmail(email);
  const user = sessionFromEmail(email);
  if (user) await setSessionCookie(user);

  return NextResponse.json({ message: "Email verified", email, redirect: "/dashboard", user });
}
