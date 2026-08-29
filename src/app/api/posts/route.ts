import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { postSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  if (type !== "ANNOUNCEMENT" && type !== "FREE") {
    return NextResponse.json({ error: "type 파라미터가 필요합니다." }, { status: 400 });
  }

  const posts = await prisma.post.findMany({
    where: { type },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    include: {
      author: { select: { id: true, name: true, avatarColor: true, department: true } },
      _count: { select: { comments: true } },
    },
  });

  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "입력값이 올바르지 않습니다." },
      { status: 400 },
    );
  }

  const { type, title, content, pinned } = parsed.data;

  if (type === "ANNOUNCEMENT" && user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "공지사항은 관리자만 작성할 수 있습니다." },
      { status: 403 },
    );
  }

  const post = await prisma.post.create({
    data: {
      type,
      title,
      content,
      pinned: type === "ANNOUNCEMENT" ? Boolean(pinned) : false,
      authorId: user.id,
    },
  });

  return NextResponse.json({ post }, { status: 201 });
}
