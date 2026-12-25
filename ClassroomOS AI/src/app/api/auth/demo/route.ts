import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ensureDemoUsers, getDemoUser } from "@/lib/db";
import { setSessionCookie, getDashboardPath, getSessionUser } from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const role = body.role === "student" ? "student" : "teacher";

  if (isSupabaseConfigured()) {
    const creds = await ensureDemoUsers(role);
    if (!creds) {
      return NextResponse.json({ error: "Demo setup failed" }, { status: 500 });
    }
    const login = role === "student" ? creds.student : creds.teacher;
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(login);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const user = await getSessionUser();
    return NextResponse.json({ user, redirect: getDashboardPath(role) });
  }

  const user = getDemoUser(role);
  await setSessionCookie(user);
  return NextResponse.json({ user, redirect: getDashboardPath(role) });
}
