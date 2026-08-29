import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { commentSchema } from "@/lib/validation";

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/posts/[id]/comments">,
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await ctx.params;
  const post = await prisma.post.findUnique({ where: { id } });
  if (!post) {
    return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값이 올바르지 않습니다." },
      { status: 400 },
    );
  }

  const comment = await prisma.comment.create({
    data: {
      content: parsed.data.content,
      postId: id,
      authorId: user.id,
    },
    include: { author: { select: { id: true, name: true, avatarColor: true } } },
  });

  return NextResponse.json({ comment }, { status: 201 });
}
