import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getDashboardPath, verifySessionToken } from "@/lib/auth/session-token";
import { isSupabaseConfigured, getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/config";
import { updateSession } from "@/lib/supabase/middleware";

const publicPaths = [
  "/",
  "/login",
  "/signup",
  "/forgot-password",
  "/auth/callback",
  "/api/auth",
  "/api/billing/webhook",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublic = publicPaths.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  const isProtected =
    pathname.startsWith("/teacher") || pathname.startsWith("/student");

  if (!isProtected || isPublic) {
    return NextResponse.next();
  }

  let role: "teacher" | "student" = "teacher";
  let supabaseResponse: NextResponse | null = null;

  if (isSupabaseConfigured()) {
    let response = await updateSession(request);
    supabaseResponse = response;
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

    role = user.user_metadata?.role === "student" ? "student" : "teacher";
  } else {
    const session = request.cookies.get("cos_session")?.value;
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
    role = user.role;
  }

  if (pathname.startsWith("/teacher") && role !== "teacher") {
    return NextResponse.redirect(new URL(getDashboardPath("student"), request.url));
  }

  if (pathname.startsWith("/student") && role !== "student") {
    return NextResponse.redirect(new URL(getDashboardPath("teacher"), request.url));
  }

  return supabaseResponse ?? NextResponse.next();
}

export const config = {
  matcher: ["/teacher/:path*", "/student/:path*", "/auth/callback"],
};
