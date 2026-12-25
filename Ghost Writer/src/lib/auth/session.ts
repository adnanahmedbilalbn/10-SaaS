import { cookies } from "next/headers";

import { NextResponse } from "next/server";

import type { SessionUser, UserIntegrations } from "@/types";

import { isSupabaseConfigured } from "@/lib/supabase/config";

import { SESSION_COOKIE, signSession, verifySessionToken } from "@/lib/auth/session-token";



export { SESSION_COOKIE, signSession, verifySessionToken };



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



export function maskSecret(value: string | undefined): string {

  if (!value) return "";

  if (value.length <= 8) return "••••••••";

  return `${value.slice(0, 4)}••••${value.slice(-4)}`;

}



export type IntegrationStatus = {

  anthropic: boolean;

  linkedin: boolean;

  twitter: boolean;

};



export function getIntegrationStatus(integrations: UserIntegrations): IntegrationStatus {

  return {

    anthropic: !!integrations.anthropic_api_key,

    linkedin: !!integrations.linkedin_access_token,

    twitter: !!integrations.twitter_bearer_token,

  };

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


