import { NextResponse } from "next/server";

import { requireAuthUser } from "@/lib/auth/session";

import { getPost, getDemoPosts } from "@/lib/db";



export async function GET(

  _request: Request,

  { params }: { params: { postId: string } }

) {

  const auth = await requireAuthUser();

  if ("response" in auth) return auth.response;



  if (auth.user.is_demo) {

    const post = getDemoPosts().find((p) => p.id === params.postId) || getDemoPosts()[0];

    return NextResponse.json({ post, user: auth.user });

  }



  const post = await getPost(auth.user.id, params.postId);

  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });



  return NextResponse.json({ post, user: auth.user });

}

