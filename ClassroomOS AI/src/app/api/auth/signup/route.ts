import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getDemoUser, setupNewUser } from "@/lib/db";
import { setSessionCookie, getDashboardPath } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const { email, password, full_name, role = "teacher" } = body;

  if (!email || !full_name) {
    return NextResponse.json({ error: "Email and name required" }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    if (!password || password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const supabase = await createClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";
    const userRole = role === "student" ? "student" : "teacher";

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name, role: userRole },
        emailRedirectTo: `${appUrl}/auth/callback`,
      },
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    if (data.user) await setupNewUser(data.user.id, full_name, userRole);

    return NextResponse.json({
      redirect: "/login",
      message: "Account created — sign in to continue",
    });
  }

  const user = {
    ...getDemoUser(role === "student" ? "student" : "teacher"),
    id: `user-${Date.now()}`,
    email,
    full_name,
    role: role === "student" ? "student" : "teacher",
    is_demo: false,
    created_at: new Date().toISOString(),
  } as const;

  await setSessionCookie(user);
  return NextResponse.json({ user, redirect: getDashboardPath(user.role) });
}
