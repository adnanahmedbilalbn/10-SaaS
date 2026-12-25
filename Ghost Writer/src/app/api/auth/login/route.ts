import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { authenticateLocalUser } from "@/lib/db";
import { setSessionCookie, getSessionUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }
      const user = await getSessionUser();
      const redirect = user?.onboarding_complete ? "/dashboard" : "/onboarding";
      return NextResponse.json({ user, redirect });
    }

    const user = authenticateLocalUser(email, password);
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    await setSessionCookie(user);
    const redirect = user.onboarding_complete ? "/dashboard" : "/onboarding";
    return NextResponse.json({ user, redirect });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
