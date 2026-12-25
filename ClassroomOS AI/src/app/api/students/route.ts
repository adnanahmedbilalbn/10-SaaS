import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import {
  getDashboardSnapshot,
  getStudent,
  getStudentsForTeacher,
} from "@/lib/db";

export async function GET(request: Request) {
  const auth = await requireAuthUser("teacher");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const subject = searchParams.get("subject");
  const alert = searchParams.get("alert");

  if (id) {
    const student = await getStudent(auth.user.id, id);
    if (!student) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ student });
  }

  let students = await getStudentsForTeacher(auth.user.id);

  if (subject) {
    students = students.filter((s) => s.subjects.includes(subject));
  }

  if (alert === "needs_attention") {
    students = students.filter((s) => s.status === "needs_attention");
  }

  return NextResponse.json({
    students,
    snapshot: getDashboardSnapshot(students),
  });
}
