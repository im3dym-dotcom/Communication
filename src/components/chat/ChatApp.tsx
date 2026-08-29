"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { Avatar } from "@/components/Avatar";
import { formatDateTime, formatRelative } from "@/lib/format";

type ConversationSummary = {
  id: string;
  isGroup: boolean;
  name: string | null;
  otherParticipants: { id: string; name: string; avatarColor: string; department: string | null }[];
  lastMessage: { content: string; createdAt: string } | null;
  unreadCount: number;
};

type Message = {
  id: string;
  conversationId: string;
  content: string;
  createdAt: string;
  sender: { id: string; name: string; avatarColor: string };
};

function conversationTitle(conv: ConversationSummary) {
  if (conv.isGroup) return conv.name ?? "그룹 채팅";
  return conv.otherParticipants[0]?.name ?? "알 수 없음";
}

export function ChatApp({
  currentUser,
  initialWithUserId,
}: {
  currentUser: { id: string; name: string; avatarColor: string };
  initialWithUserId?: string;
}) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const selectedIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const refreshConversations = useCallback(async () => {
    const res = await fetch("/api/conversations");
    if (!res.ok) return;
    const data = await res.json();
    setConversations(data.conversations);
    return data.conversations as ConversationSummary[];
  }, []);

  const loadMessages = useCallback(async (id: string) => {
    setLoadingMessages(true);
    try {
      const res = await fetch(`/api/conversations/${id}/messages`);
      const data = await res.json();
      setMessages(data.messages ?? []);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const selectConversation = useCallback(
    (id: string) => {
      setSelectedId(id);
      socketRef.current?.emit("conversation:join", id);
      loadMessages(id);
    },
    [loadMessages],
  );

  // Connect socket once.
  useEffect(() => {
    const socket = io({ path: "/socket.io" });
    socketRef.current = socket;

    socket.on("message:new", (message: Message) => {
      if (message.conversationId === selectedIdRef.current) {
        setMessages((prev) =>
          prev.some((m) => m.id === message.id) ? prev : [...prev, message],
        );
      }
      refreshConversations();
    });

    socket.on("conversation:new", () => refreshConversations());
    socket.on("conversation:updated", () => refreshConversations());

    return () => {
      socket.disconnect();
    };
  }, [refreshConversations]);

  // Initial load + optional deep-link to a DM with a given user.
  useEffect(() => {
    (async () => {
      if (initialWithUserId) {
        const res = await fetch("/api/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: initialWithUserId }),
        });
        if (res.ok) {
          const data = await res.json();
          await refreshConversations();
          selectConversation(data.conversation.id);
          return;
        }
      }
      const list = await refreshConversations();
      if (list && list.length > 0) {
        selectConversation(list[0].id);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = draft.trim();
    if (!content || !selectedId || !socketRef.current) return;
    socketRef.current.emit(
      "message:send",
      { conversationId: selectedId, content },
      (res: { ok: boolean; message?: Message }) => {
        if (res.ok && res.message) {
          setMessages((prev) =>
            prev.some((m) => m.id === res.message!.id) ? prev : [...prev, res.message!],
          );
        }
      },
    );
    setDraft("");
  }

  const selectedConversation = conversations.find((c) => c.id === selectedId) ?? null;

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-5xl gap-4 px-4 py-6">
      <aside className="card w-72 shrink-0 overflow-y-auto">
        <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">
          대화 목록
        </div>
        {conversations.length === 0 ? (
          <p className="px-4 py-6 text-sm text-slate-400">
            직원 디렉토리에서 동료를 찾아 대화를 시작해보세요.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {conversations.map((conv) => (
              <li key={conv.id}>
                <button
                  onClick={() => selectConversation(conv.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-slate-50 ${
                    conv.id === selectedId ? "bg-indigo-50" : ""
                  }`}
                >
                  <Avatar
                    name={conversationTitle(conv)}
                    color={conv.otherParticipants[0]?.avatarColor ?? "#6366f1"}
                    size={38}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {conversationTitle(conv)}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-slate-500">
                      {conv.lastMessage?.content ?? "대화를 시작해보세요"}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      <section className="card flex flex-1 flex-col overflow-hidden">
        {!selectedConversation ? (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
            대화를 선택해주세요.
          </div>
        ) : (
          <>
            <div className="border-b border-slate-100 px-5 py-3">
              <p className="text-sm font-semibold text-slate-900">
                {conversationTitle(selectedConversation)}
              </p>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {loadingMessages ? (
                <p className="text-sm text-slate-400">불러오는 중...</p>
              ) : (
                messages.map((msg) => {
                  const mine = msg.sender.id === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}
                    >
                      {!mine && <Avatar name={msg.sender.name} color={msg.sender.avatarColor} size={28} />}
                      <div className={`max-w-[70%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
                        {!mine && (
                          <span className="mb-0.5 text-xs text-slate-500">{msg.sender.name}</span>
                        )}
                        <div
                          className={`rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                            mine
                              ? "rounded-br-sm bg-indigo-600 text-white"
                              : "rounded-bl-sm bg-slate-100 text-slate-800"
                          }`}
                          title={formatDateTime(msg.createdAt)}
                        >
                          {msg.content}
                        </div>
                        <span className="mt-0.5 text-[10px] text-slate-400">
                          {formatRelative(msg.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-100 px-4 py-3">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="메시지를 입력하세요"
                className="input flex-1"
              />
              <button type="submit" className="btn-primary shrink-0">
                전송
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
