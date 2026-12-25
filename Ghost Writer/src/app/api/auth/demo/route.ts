import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createDemoUserLocal, ensureDemoUser } from "@/lib/db";
import { setSessionCookie, getSessionUser } from "@/lib/auth/session";

export async function POST() {
  if (isSupabaseConfigured()) {
    const creds = await ensureDemoUser();
    if (!creds) {
      return NextResponse.json({ error: "Demo setup failed" }, { status: 500 });
    }
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(creds);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const user = await getSessionUser();
    return NextResponse.json({
      user,
      redirect: "/dashboard",
      message:
        "Demo session started. Explore with sample data — connect your own API keys in Settings to go live.",
    });
  }

  const user = createDemoUserLocal();
  await setSessionCookie(user);
  return NextResponse.json({
    user,
    redirect: "/dashboard",
    message:
      "Demo session started. Explore with sample data — connect your own API keys in Settings to go live.",
  });
}
