import { NextResponse } from "next/server";

import { getSessionUser, canCreateDocument } from "@/lib/auth/session";

import { duplicateDocument } from "@/lib/db";



export async function POST(

  _request: Request,

  { params }: { params: { id: string } }

) {

  const user = await getSessionUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });



  if (!canCreateDocument(user)) {

    return NextResponse.json({ error: "Document limit reached for your plan" }, { status: 403 });

  }



  const document = await duplicateDocument(user.id, params.id);

  if (!document) return NextResponse.json({ error: "Not found" }, { status: 404 });



  return NextResponse.json({ document });

}

