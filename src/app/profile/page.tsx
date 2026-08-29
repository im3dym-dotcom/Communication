import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { ProfileForm } from "@/components/ProfileForm";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">프로필 수정</h1>
      <ProfileForm
        user={{
          id: user.id,
          name: user.name,
          department: user.department ?? "",
          position: user.position ?? "",
          phone: user.phone ?? "",
          bio: user.bio ?? "",
        }}
      />
    </div>
  );
}
