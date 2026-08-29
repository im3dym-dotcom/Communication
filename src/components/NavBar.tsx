import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { NavLinks } from "@/components/NavLinks";
import { LogoutButton } from "@/components/LogoutButton";

export async function NavBar() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-base font-semibold text-slate-900">
            사내 소통 플랫폼
          </Link>
          <NavLinks />
        </div>
        <div className="flex items-center gap-3">
          <Link href="/profile" className="flex items-center gap-2">
            <Avatar name={user.name} color={user.avatarColor} size={30} />
            <span className="hidden text-sm text-slate-700 sm:inline">{user.name}</span>
          </Link>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
