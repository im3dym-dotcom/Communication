"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type ProfileData = {
  id: string;
  name: string;
  department: string;
  position: string;
  phone: string;
  bio: string;
};

export function ProfileForm({ user }: { user: ProfileData }) {
  const router = useRouter();
  const [form, setForm] = useState(user);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof ProfileData>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "저장에 실패했습니다.");
        return;
      }
      setSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-6">
      <div>
        <label className="block text-sm font-medium text-slate-700">이름</label>
        <input
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className="input"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700">부서</label>
          <input
            value={form.department}
            onChange={(e) => update("department", e.target.value)}
            className="input"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">직급</label>
          <input
            value={form.position}
            onChange={(e) => update("position", e.target.value)}
            className="input"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">연락처</label>
        <input
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          className="input"
          placeholder="010-0000-0000"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">소개</label>
        <textarea
          rows={4}
          value={form.bio}
          onChange={(e) => update("bio", e.target.value)}
          className="input"
          placeholder="한 줄 소개를 남겨보세요"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">저장되었습니다.</p>}

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "저장 중..." : "저장"}
        </button>
      </div>
    </form>
  );
}
