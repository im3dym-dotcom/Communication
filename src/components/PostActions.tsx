"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function PostActions({
  postId,
  basePath,
  canDelete,
  canPin,
  pinned,
}: {
  postId: string;
  basePath: string;
  canDelete: boolean;
  canPin?: boolean;
  pinned?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleDelete() {
    if (!confirm("게시글을 삭제할까요? 되돌릴 수 없습니다.")) return;
    setPending(true);
    const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    setPending(false);
    if (res.ok) {
      router.push(basePath);
      router.refresh();
    }
  }

  async function handleTogglePin() {
    setPending(true);
    const res = await fetch(`/api/posts/${postId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !pinned }),
    });
    setPending(false);
    if (res.ok) {
      router.refresh();
    }
  }

  if (!canDelete && !canPin) return null;

  return (
    <div className="flex items-center gap-3 text-sm">
      {canPin && (
        <button
          onClick={handleTogglePin}
          disabled={pending}
          className="text-slate-500 hover:text-indigo-600 disabled:opacity-60"
        >
          {pinned ? "고정 해제" : "상단 고정"}
        </button>
      )}
      {canDelete && (
        <button
          onClick={handleDelete}
          disabled={pending}
          className="text-slate-500 hover:text-red-600 disabled:opacity-60"
        >
          삭제
        </button>
      )}
    </div>
  );
}
