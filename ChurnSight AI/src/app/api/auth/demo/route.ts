import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createDemoUserLocal, ensureDemoUser } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth/session";
import { getSessionUser } from "@/lib/auth/session";

export async function POST() {
  if (isSupabaseConfigured()) {
    const credentials = await ensureDemoUser();
    if (!credentials) {
      return NextResponse.json({ error: "Demo setup failed" }, { status: 500 });
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(credentials);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const user = await getSessionUser();
    return NextResponse.json({ user, redirect: "/dashboard" });
  }

  const user = createDemoUserLocal();
  await setSessionCookie(user);
  return NextResponse.json({ user, redirect: "/dashboard" });
}
