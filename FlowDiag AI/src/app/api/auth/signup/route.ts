import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createLocalUser } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const { email, password, full_name, company } = await request.json();
    if (!email || !password || !full_name) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3002";
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: {
          data: { full_name, company: company || "" },
          emailRedirectTo: `${appUrl}/auth/callback`,
        },
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      if (data.user && company) {
        await supabase.from("profiles").update({ company }).eq("id", data.user.id);
      }
      return NextResponse.json({ redirect: "/login", message: "Check your email to verify your account" });
    }

    const user = createLocalUser(email, password, full_name);
    if (company) {
      const { updateUser } = await import("@/lib/db");
      await updateUser(user.id, { company });
    }
    await setSessionCookie(user);
    return NextResponse.json({ user, redirect: "/dashboard" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Signup failed" }, { status: 400 });
  }
}
