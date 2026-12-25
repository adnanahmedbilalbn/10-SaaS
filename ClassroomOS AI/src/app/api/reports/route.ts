import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getStudentsForTeacher, getWeeklyReports } from "@/lib/db";

export async function POST() {
  const auth = await requireAuthUser("teacher");
  if ("response" in auth) return auth.response;

  const students = await getStudentsForTeacher(auth.user.id);
  const reports = getWeeklyReports(students);

  return NextResponse.json({
    sent: reports.length,
    reports,
    message: `Weekly reports queued for ${reports.length} families`,
  });
}
