import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getDemoUser } from "@/lib/db";
import { setSessionCookie, getDashboardPath, getSessionUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const role = body.role === "student" ? "student" : "teacher";

  if (!body.email?.trim()) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  if (isSupabaseConfigured()) {
    if (!body.password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 });
    }
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: body.email.trim(),
      password: body.password,
    });
    if (error) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    const user = await getSessionUser();
    return NextResponse.json({ user, redirect: getDashboardPath(user?.role || role) });
  }

  const user = { ...getDemoUser(role), email: body.email.trim() };
  await setSessionCookie(user);
  return NextResponse.json({ user, redirect: getDashboardPath(role) });
}
