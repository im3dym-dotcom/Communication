import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/Avatar";

export default async function DirectoryPage({ searchParams }: PageProps<"/directory">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";

  const users = await prisma.user.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query } },
            { department: { contains: query } },
            { position: { contains: query } },
            { email: { contains: query } },
          ],
        }
      : undefined,
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">직원 디렉토리</h1>
        <p className="mt-1 text-sm text-slate-500">
          이름, 부서, 직급으로 동료를 검색해보세요.
        </p>
      </div>

      <form className="mb-6" action="/directory" method="GET">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="이름, 부서, 직급, 이메일 검색"
          className="input max-w-sm"
        />
      </form>

      {users.length === 0 ? (
        <div className="card px-6 py-16 text-center text-sm text-slate-500">
          검색 결과가 없습니다.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {users.map((u) => (
            <li key={u.id}>
              <Link
                href={`/directory/${u.id}`}
                className="card flex items-center gap-4 p-4 transition hover:shadow-md"
              >
                <Avatar name={u.name} color={u.avatarColor} size={44} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {[u.department, u.position].filter(Boolean).join(" · ") || u.email}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
