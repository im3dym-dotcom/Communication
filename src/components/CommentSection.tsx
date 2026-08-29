"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Avatar } from "@/components/Avatar";
import { formatRelative } from "@/lib/format";

type CommentItem = {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; avatarColor: string };
};

export function CommentSection({
  postId,
  initialComments,
  currentUserId,
  isAdmin,
}: {
  postId: string;
  initialComments: CommentItem[];
  currentUserId: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "댓글 작성에 실패했습니다.");
        return;
      }
      setComments((prev) => [...prev, data.comment]);
      setContent("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(commentId: string) {
    if (!confirm("댓글을 삭제할까요?")) return;
    const res = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      router.refresh();
    }
  }

  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-slate-900">댓글 {comments.length}개</h2>

      <ul className="mt-3 space-y-4">
        {comments.map((comment) => (
          <li key={comment.id} className="flex gap-3">
            <Avatar name={comment.author.name} color={comment.author.avatarColor} size={30} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-900">{comment.author.name}</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">
                    {formatRelative(comment.createdAt)}
                  </span>
                  {(comment.author.id === currentUserId || isAdmin) && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-xs text-slate-400 hover:text-red-500"
                    >
                      삭제
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-0.5 whitespace-pre-wrap text-sm text-slate-700">
                {comment.content}
              </p>
            </div>
          </li>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-slate-400">첫 댓글을 남겨보세요.</p>
        )}
      </ul>

      <form onSubmit={handleSubmit} className="mt-4 flex items-start gap-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="댓글을 입력하세요"
          rows={2}
          className="input"
        />
        <button type="submit" disabled={submitting} className="btn-primary shrink-0">
          등록
        </button>
      </form>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
