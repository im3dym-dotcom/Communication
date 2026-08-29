import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { PostList } from "@/components/PostList";

export default async function AnnouncementsPage() {
  const user = await getCurrentUser();
  const posts = await prisma.post.findMany({
    where: { type: "ANNOUNCEMENT" },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    include: {
      author: { select: { id: true, name: true, avatarColor: true, department: true } },
      _count: { select: { comments: true } },
    },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">공지사항</h1>
          <p className="mt-1 text-sm text-slate-500">회사의 중요한 소식을 확인하세요.</p>
        </div>
        {user?.role === "ADMIN" && (
          <Link href="/announcements/new" className="btn-primary">
            공지 작성
          </Link>
        )}
      </div>
      <PostList posts={posts} basePath="/announcements" />
    </div>
  );
}
