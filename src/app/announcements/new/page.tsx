import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { PostForm } from "@/components/PostForm";

export default async function NewAnnouncementPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/announcements");

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">공지사항 작성</h1>
      <PostForm type="ANNOUNCEMENT" basePath="/announcements" showPinOption />
    </div>
  );
}
