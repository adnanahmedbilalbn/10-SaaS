import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { verifyAuthToken } from "@/lib/auth/tokens";
import { getLocalUserByEmail, verifyLocalEmail } from "@/lib/db";
import { getSessionUser, setSessionCookie } from "@/lib/auth/session";

function sessionFromEmail(email: string) {
  const user = getLocalUserByEmail(email);
  if (!user) return null;
  const { password_hash, api_keys, documents, ...session } = user;
  void password_hash;
  void api_keys;
  void documents;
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

    const payload = verifyAuthToken(token, "verify");
    if (!payload) {
      return NextResponse.json({ error: "Invalid or expired verification link" }, { status: 400 });
    }

    verifyLocalEmail(payload.email);

    const session = await getSessionUser();
    if (session && session.email === payload.email) {
      await setSessionCookie({ ...session, email_verified: true });
    } else {
      const user = sessionFromEmail(payload.email);
      if (user) await setSessionCookie(user);
    }

    return NextResponse.json({ message: "Email verified", redirect: "/dashboard" });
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

  const payload = verifyAuthToken(token, "verify");
  if (!payload) {
    return NextResponse.json({ error: "Invalid or expired verification link" }, { status: 400 });
  }

  verifyLocalEmail(payload.email);
  const user = sessionFromEmail(payload.email);
  if (user) await setSessionCookie(user);

  return NextResponse.json({ message: "Email verified", email: payload.email, redirect: "/dashboard", user });
}
