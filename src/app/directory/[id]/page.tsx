import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";

export default async function DirectoryDetailPage({
  params,
}: PageProps<"/directory/[id]">) {
  const { id } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) return null;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) notFound();

  const isSelf = user.id === currentUser.id;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="card p-8">
        <div className="flex items-center gap-5">
          <Avatar name={user.name} color={user.avatarColor} size={72} />
          <div>
            <h1 className="text-xl font-semibold text-slate-900">{user.name}</h1>
            <p className="text-sm text-slate-500">
              {[user.department, user.position].filter(Boolean).join(" · ")}
            </p>
            {user.role === "ADMIN" && (
              <span className="mt-1 inline-block rounded bg-indigo-100 px-1.5 py-0.5 text-xs font-medium text-indigo-700">
                관리자
              </span>
            )}
          </div>
        </div>

        <dl className="mt-6 space-y-3 border-t border-slate-100 pt-6 text-sm">
          <div className="flex gap-3">
            <dt className="w-20 shrink-0 text-slate-500">이메일</dt>
            <dd className="text-slate-800">{user.email}</dd>
          </div>
          {user.phone && (
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-slate-500">연락처</dt>
              <dd className="text-slate-800">{user.phone}</dd>
            </div>
          )}
          {user.bio && (
            <div className="flex gap-3">
              <dt className="w-20 shrink-0 text-slate-500">소개</dt>
              <dd className="whitespace-pre-wrap text-slate-800">{user.bio}</dd>
            </div>
          )}
        </dl>

        <div className="mt-6 flex gap-2">
          {isSelf ? (
            <Link href="/profile" className="btn-secondary">
              프로필 수정
            </Link>
          ) : (
            <Link href={`/chat?with=${user.id}`} className="btn-primary">
              메시지 보내기
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
