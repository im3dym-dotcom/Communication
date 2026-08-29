import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { formatDateTime } from "@/lib/format";
import { CommentSection } from "@/components/CommentSection";
import { PostActions } from "@/components/PostActions";

export default async function AnnouncementDetailPage({
  params,
}: PageProps<"/announcements/[id]">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return null;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, avatarColor: true, department: true } },
      comments: {
        orderBy: { createdAt: "asc" },
        include: { author: { select: { id: true, name: true, avatarColor: true } } },
      },
    },
  });

  if (!post || post.type !== "ANNOUNCEMENT") notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <article className="card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            {post.pinned && (
              <span className="mb-2 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-700">
                고정
              </span>
            )}
            <h1 className="text-xl font-semibold text-slate-900">{post.title}</h1>
          </div>
          <PostActions
            postId={post.id}
            basePath="/announcements"
            canDelete={post.authorId === user.id || user.role === "ADMIN"}
            canPin={user.role === "ADMIN"}
            pinned={post.pinned}
          />
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Avatar name={post.author.name} color={post.author.avatarColor} size={32} />
          <div>
            <p className="text-sm font-medium text-slate-900">{post.author.name}</p>
            <p className="text-xs text-slate-500">
              {post.author.department ?? ""} · {formatDateTime(post.createdAt)}
            </p>
          </div>
        </div>

        <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
          {post.content}
        </div>
      </article>

      <div className="card mt-4 p-6">
        <CommentSection
          postId={post.id}
          initialComments={post.comments.map((c) => ({
            ...c,
            createdAt: c.createdAt.toISOString(),
          }))}
          currentUserId={user.id}
          isAdmin={user.role === "ADMIN"}
        />
      </div>
    </div>
  );
}
