import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/auth/session";
import { getProjects, addProject } from "@/lib/db";
import type { Project } from "@/types";

export async function GET() {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;
  const projects = await getProjects(auth.user.id, auth.user.is_demo);
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const auth = await requireAuthUser();
  if ("response" in auth) return auth.response;

  const body = await request.json();
  const project: Project = {
    id: `proj-${Date.now()}`,
    user_id: auth.user.id,
    name: body.name || "Untitled Project",
    fileName: body.fileName || "transcript.txt",
    meetingDate: new Date().toISOString().split("T")[0],
    duration: body.duration || "00:00",
    status: body.status || "processing",
    meetingType: body.meetingType,
    attendees: body.attendees,
    transcript: body.transcript || [],
    spec: body.spec || {
      overview: "",
      functionalRequirements: [],
      userStories: [],
      dataEntities: [],
      apiEndpoints: [],
      openQuestions: [],
      decisions: [],
      outOfScope: [],
      diagrams: [],
    },
  };

  const saved = await addProject(auth.user.id, project);
  if (!saved) return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  return NextResponse.json({ project: saved });
}
