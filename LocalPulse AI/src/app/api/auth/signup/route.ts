import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createLocalUser, seedNewUser } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const { email, password, full_name, business_name, business_type, city } = await request.json();

    if (!email || !password || !full_name || !business_name) {
      return NextResponse.json({ error: "All required fields must be filled" }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const firstName = full_name.split(" ")[0] || "Owner";

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name,
            business_name,
            business_type: business_type || "Local Business",
            city: city || "Portland",
          },
          emailRedirectTo: `${appUrl}/auth/callback?next=/setup`,
        },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      if (data.user) {
        await supabase
          .from("profiles")
          .update({
            business_name,
            business_type: business_type || "Local Business",
            city: city || "Portland",
            owner_first_name: firstName,
          })
          .eq("id", data.user.id);

        await seedNewUser(data.user.id, firstName);
      }

      return NextResponse.json({
        redirect: "/login",
        message: "Check your email to verify your account, then sign in",
      });
    }

    const user = createLocalUser(
      email,
      password,
      full_name,
      business_name,
      business_type || "Local Business",
      city || "Portland"
    );

    await setSessionCookie(user);

    return NextResponse.json({
      user,
      redirect: "/setup",
      message: "Account created — complete setup to get started",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Signup failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
