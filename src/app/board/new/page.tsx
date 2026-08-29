import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { PostForm } from "@/components/PostForm";

export default async function NewBoardPostPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">글쓰기</h1>
      <PostForm type="FREE" basePath="/board" />
    </div>
  );
}
