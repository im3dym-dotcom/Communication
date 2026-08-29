import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { formatRelative } from "@/lib/format";

type PostListItem = {
  id: string;
  title: string;
  pinned: boolean;
  createdAt: Date | string;
  author: { name: string; avatarColor: string; department: string | null };
  _count: { comments: number };
};

export function PostList({
  posts,
  basePath,
}: {
  posts: PostListItem[];
  basePath: string;
}) {
  if (posts.length === 0) {
    return (
      <div className="card px-6 py-16 text-center text-sm text-slate-500">
        아직 게시글이 없습니다. 첫 글을 작성해보세요.
      </div>
    );
  }

  return (
    <ul className="card divide-y divide-slate-100">
      {posts.map((post) => (
        <li key={post.id}>
          <Link
            href={`${basePath}/${post.id}`}
            className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50"
          >
            <Avatar name={post.author.name} color={post.author.avatarColor} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {post.pinned && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-700">
                    고정
                  </span>
                )}
                <p className="truncate text-sm font-medium text-slate-900">{post.title}</p>
                {post._count.comments > 0 && (
                  <span className="text-xs text-slate-400">
                    댓글 {post._count.comments}
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {post.author.name}
                {post.author.department ? ` · ${post.author.department}` : ""} ·{" "}
                {formatRelative(post.createdAt)}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
