import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isEmailVerified, verifySessionToken } from "@/lib/auth/session-token";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updateSession } from "@/lib/supabase/middleware";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/config";

const publicPaths = [
  "/",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/verify-pending",
  "/auth/callback",
  "/api/auth",
  "/api/billing/webhook",
];

const protectedMatchers = [
  "/dashboard",
  "/intake",
  "/narrative",
  "/investors",
  "/outreach",
  "/deck",
  "/qa",
  "/settings",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = publicPaths.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  const isProtected = protectedMatchers.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  if (!isProtected || isPublic) {
    return NextResponse.next();
  }

  if (isSupabaseConfigured()) {
    let response = await updateSession(request);

    const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (!user.email_confirmed_at) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_demo")
        .eq("id", user.id)
        .maybeSingle();
      if (!profile?.is_demo) {
        return NextResponse.redirect(new URL("/verify-pending", request.url));
      }
    }

    return response;
  }

  const session = request.cookies.get("pos_session")?.value;
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const user = verifySessionToken(session);
  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!isEmailVerified(user)) {
    return NextResponse.redirect(new URL("/verify-pending", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/intake/:path*",
    "/narrative/:path*",
    "/investors/:path*",
    "/outreach/:path*",
    "/deck/:path*",
    "/qa/:path*",
    "/settings/:path*",
    "/auth/callback",
  ],
};
