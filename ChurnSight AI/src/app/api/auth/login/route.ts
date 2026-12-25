import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { authenticateLocalUser } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth/session";
import { getSessionUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }

      const user = await getSessionUser();
      if (!user) {
        return NextResponse.json({ error: "Login failed" }, { status: 500 });
      }

      if (!user.email_verified && !user.is_demo) {
        await supabase.auth.signOut();
        return NextResponse.json(
          { error: "Please verify your email before signing in", code: "EMAIL_NOT_VERIFIED" },
          { status: 403 }
        );
      }

      return NextResponse.json({ user, redirect: "/dashboard" });
    }

    const user = authenticateLocalUser(email, password);
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    if (!user.email_verified && !user.is_demo) {
      return NextResponse.json(
        { error: "Please verify your email before signing in", code: "EMAIL_NOT_VERIFIED" },
        { status: 403 }
      );
    }

    await setSessionCookie(user);
    return NextResponse.json({ user, redirect: "/dashboard" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
