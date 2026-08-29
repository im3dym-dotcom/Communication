import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { ChatApp } from "@/components/chat/ChatApp";

export default async function ChatPage({ searchParams }: PageProps<"/chat">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { with: withParam } = await searchParams;
  const initialWithUserId = typeof withParam === "string" ? withParam : undefined;

  return (
    <ChatApp
      currentUser={{ id: user.id, name: user.name, avatarColor: user.avatarColor }}
      initialWithUserId={initialWithUserId}
    />
  );
}
