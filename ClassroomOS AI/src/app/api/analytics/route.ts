import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getClassAnalytics, getStudentsForTeacher } from "@/lib/db";

export async function GET() {
  const auth = await requireAuthUser("teacher");
  if ("response" in auth) return auth.response;

  const students = await getStudentsForTeacher(auth.user.id);
  return NextResponse.json(getClassAnalytics(students));
}
