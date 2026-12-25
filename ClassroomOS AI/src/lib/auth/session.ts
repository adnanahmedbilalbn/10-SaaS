import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { SessionUser } from "@/types";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  SESSION_COOKIE,
  signSession,
  verifySessionToken,
  getDashboardPath,
} from "@/lib/auth/session-token";

export { SESSION_COOKIE, signSession, verifySessionToken, getDashboardPath };

async function getCookieSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    const { getSessionUserFromAuth } = await import("@/lib/db/supabase-db");
    return getSessionUserFromAuth();
  }
  return getCookieSessionUser();
}

export async function requireAuthUser(
  role?: SessionUser["role"]
): Promise<{ user: SessionUser } | { response: NextResponse }> {
  const user = await getSessionUser();
  if (!user) {
    return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (role && user.role !== role) {
    return { response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}

export async function setSessionCookie(user: SessionUser) {
  if (isSupabaseConfigured()) return;
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signSession(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  if (isSupabaseConfigured()) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    await supabase.auth.signOut();
    return;
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
