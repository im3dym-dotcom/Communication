"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function PostForm({
  type,
  basePath,
  showPinOption,
}: {
  type: "ANNOUNCEMENT" | "FREE";
  basePath: string;
  showPinOption?: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, title, content, pinned }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "작성에 실패했습니다.");
        return;
      }
      router.push(`${basePath}/${data.post.id}`);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-6">
      <div>
        <label className="block text-sm font-medium text-slate-700">제목</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
          placeholder="제목을 입력하세요"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">내용</label>
        <textarea
          required
          rows={10}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="input"
          placeholder="내용을 입력하세요"
        />
      </div>
      {showPinOption && (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          상단에 고정
        </label>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
        >
          취소
        </button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "게시 중..." : "게시하기"}
        </button>
      </div>
    </form>
  );
}
