import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { getLocalUser } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  if (!isSupabaseConfigured()) {
    const local = getLocalUser(user.id);
    if (local) {
      const { password_hash, projects, ...session } = local;
      void password_hash; void projects;
      return NextResponse.json({ user: session });
    }
  }
  return NextResponse.json({ user });
}
