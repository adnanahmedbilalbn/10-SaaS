import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { SessionUser } from "@/types";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  SESSION_COOKIE,
  isEmailVerified,
  signSession,
  verifySessionToken,
} from "@/lib/auth/session-token";

export { SESSION_COOKIE, isEmailVerified, signSession, verifySessionToken };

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

export async function requireAuthUser():
  Promise<{ user: SessionUser } | { response: NextResponse }> {
  const user = await getSessionUser();
  if (!user) {
    return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!isEmailVerified(user)) {
    return {
      response: NextResponse.json(
        { error: "Please verify your email before continuing", code: "EMAIL_NOT_VERIFIED" },
        { status: 403 }
      ),
    };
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

export function isSubscriptionActive(user: SessionUser): boolean {
  if (user.is_demo) return true;
  if (user.subscription_status === "active" || user.subscription_status === "trialing") {
    if (user.subscription_expires_at) {
      return new Date(user.subscription_expires_at) > new Date();
    }
    if (user.trial_ends_at) {
      return new Date(user.trial_ends_at) > new Date();
    }
    return true;
  }
  return false;
}

export function getSupplierLimit(tier: SessionUser["subscription_tier"]): number {
  if (tier === "enterprise") return -1;
  if (tier === "growth") return 100;
  if (tier === "starter") return 25;
  return 5;
}

export function canAddSupplier(user: SessionUser, currentCount: number): boolean {
  if (user.is_demo) return true;
  const limit = getSupplierLimit(user.subscription_tier);
  if (limit === -1) return isSubscriptionActive(user);
  return isSubscriptionActive(user) && currentCount < limit;
}
