import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { formatRelative } from "@/lib/format";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [announcements, employeeCount] = await Promise.all([
    prisma.post.findMany({
      where: { type: "ANNOUNCEMENT" },
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      take: 5,
      include: {
        author: { select: { name: true, avatarColor: true } },
      },
    }),
    prisma.user.count(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900">안녕하세요, {user.name}님 👋</h1>
      <p className="mt-1 text-sm text-slate-500">
        오늘도 좋은 하루 되세요. 현재 {employeeCount}명의 동료가 함께하고 있어요.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <QuickLink href="/board" label="자유게시판" />
        <QuickLink href="/chat" label="채팅" />
        <QuickLink href="/directory" label="직원 디렉토리" />
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">최근 공지사항</h2>
          <Link href="/announcements" className="text-xs font-medium text-indigo-600 hover:underline">
            전체보기
          </Link>
        </div>

        {announcements.length === 0 ? (
          <div className="card px-6 py-10 text-center text-sm text-slate-500">
            아직 등록된 공지사항이 없습니다.
          </div>
        ) : (
          <ul className="card divide-y divide-slate-100">
            {announcements.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/announcements/${post.id}`}
                  className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50"
                >
                  <Avatar name={post.author.name} color={post.author.avatarColor} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      {post.pinned && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-700">
                          고정
                        </span>
                      )}
                      <p className="truncate text-sm font-medium text-slate-900">{post.title}</p>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {post.author.name} · {formatRelative(post.createdAt)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="card flex items-center justify-center px-4 py-6 text-sm font-medium text-slate-700 transition hover:shadow-md"
    >
      {label}
    </Link>
  );
}
