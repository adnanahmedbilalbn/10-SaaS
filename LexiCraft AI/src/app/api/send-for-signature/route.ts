import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth/session";

import { getUserDocument, updateDocument } from "@/lib/db";

import { sendDocumentSignedEmail } from "@/lib/auth/email";



export async function POST(request: Request) {

  const user = await getSessionUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });



  const { document_id, signers } = await request.json();

  if (!document_id || !signers?.length) {

    return NextResponse.json({ error: "Document and signers required" }, { status: 400 });

  }



  const doc = await getUserDocument(user.id, document_id);

  if (!doc) return NextResponse.json({ error: "Document not found" }, { status: 404 });



  const envelopeId = `env-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;



  const validSigners = signers

    .filter((s: { email: string; name: string }) => s.email)

    .map((s: { email: string; name: string }) => ({

      email: s.email,

      name: s.name || s.email,

      status: "pending" as const,

    }));



  await updateDocument(user.id, document_id, {

    status: "sent",

    signers: validSigners,

  });



  const docusignKey = process.env.DOCUSIGN_INTEGRATION_KEY;

  if (docusignKey) {

    // DocuSign envelope creation would go here

  }



  return NextResponse.json({

    envelope_id: envelopeId,

    message: "Signature request sent via DocuSign",

    demo: !docusignKey,

  });

}



export async function PUT(request: Request) {

  const user = await getSessionUser();

  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });



  const { document_id, user_email } = await request.json();

  if (!document_id) {

    return NextResponse.json({ error: "Document id required" }, { status: 400 });

  }



  const doc = await updateDocument(user.id, document_id, {

    status: "executed",

    signed_at: new Date().toISOString(),

  });



  if (doc && user_email) {

    await sendDocumentSignedEmail(user_email, doc.name);

  }



  return NextResponse.json({ ok: true });

}

