import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PostList } from "@/components/PostList";

export default async function BoardPage() {
  const posts = await prisma.post.findMany({
    where: { type: "FREE" },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true, avatarColor: true, department: true } },
      _count: { select: { comments: true } },
    },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">자유게시판</h1>
          <p className="mt-1 text-sm text-slate-500">동료들과 자유롭게 이야기를 나눠보세요.</p>
        </div>
        <Link href="/board/new" className="btn-primary">
          글쓰기
        </Link>
      </div>
      <PostList posts={posts} basePath="/board" />
    </div>
  );
}
