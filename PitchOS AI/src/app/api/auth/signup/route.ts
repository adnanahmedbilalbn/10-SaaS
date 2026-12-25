import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createLocalUser, seedNewUser } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { email, password, full_name, company } = await request.json();

    if (!email || !password || !full_name) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name, company: company || "" },
          emailRedirectTo: `${appUrl}/auth/callback`,
        },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      if (data.user) {
        if (company) {
          await supabase.from("profiles").update({ company }).eq("id", data.user.id);
        }
        await seedNewUser(data.user.id);
      }

      return NextResponse.json({
        redirect: "/verify-pending",
        message: "Check your email to verify your account",
      });
    }

    const { createAuthToken } = await import("@/lib/auth/tokens");
    const { sendVerificationEmail } = await import("@/lib/auth/email");
    const { setSessionCookie } = await import("@/lib/auth/session");
    const { updateUser } = await import("@/lib/db");

    const user = createLocalUser(email, password, full_name);
    if (company) {
      await updateUser(user.id, { company });
    }

    const token = createAuthToken(email, "verify", 24 * 60);
    await sendVerificationEmail(email, token);

    await setSessionCookie({ ...user, email_verified: false });

    return NextResponse.json({
      user,
      redirect: "/verify-pending",
      message: "Check your email to verify your account",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Signup failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
