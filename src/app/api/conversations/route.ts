import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getIO, userRoom } from "@/lib/socket";
import { z } from "zod";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const myParticipations = await prisma.conversationParticipant.findMany({
    where: { userId: user.id },
    include: {
      conversation: {
        include: {
          participants: {
            include: {
              user: { select: { id: true, name: true, avatarColor: true, department: true } },
            },
          },
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });

  const conversations = await Promise.all(
    myParticipations.map(async (mp) => {
      const conv = mp.conversation;
      const unreadCount = await prisma.message.count({
        where: {
          conversationId: conv.id,
          senderId: { not: user.id },
          createdAt: { gt: mp.lastReadAt },
        },
      });
      const others = conv.participants
        .filter((p) => p.userId !== user.id)
        .map((p) => p.user);

      return {
        id: conv.id,
        isGroup: conv.isGroup,
        name: conv.name,
        otherParticipants: others,
        lastMessage: conv.messages[0] ?? null,
        unreadCount,
        updatedAt: conv.messages[0]?.createdAt ?? conv.createdAt,
      };
    }),
  );

  conversations.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  return NextResponse.json({ conversations });
}

const createSchema = z.union([
  z.object({ userId: z.string().min(1) }),
  z.object({
    participantIds: z.array(z.string().min(1)).min(2),
    name: z.string().trim().min(1).max(100),
  }),
]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "입력값이 올바르지 않습니다." }, { status: 400 });
  }

  if ("userId" in parsed.data) {
    const otherUserId = parsed.data.userId;
    if (otherUserId === user.id) {
      return NextResponse.json({ error: "자기 자신과는 대화할 수 없습니다." }, { status: 400 });
    }
    const otherUser = await prisma.user.findUnique({ where: { id: otherUserId } });
    if (!otherUser) {
      return NextResponse.json({ error: "사용자를 찾을 수 없습니다." }, { status: 404 });
    }

    const existing = await prisma.conversation.findFirst({
      where: {
        isGroup: false,
        AND: [
          { participants: { some: { userId: user.id } } },
          { participants: { some: { userId: otherUserId } } },
        ],
      },
    });
    if (existing) {
      return NextResponse.json({ conversation: { id: existing.id } });
    }

    const conversation = await prisma.conversation.create({
      data: {
        isGroup: false,
        participants: {
          create: [{ userId: user.id }, { userId: otherUserId }],
        },
      },
    });

    getIO()?.to(userRoom(otherUserId)).emit("conversation:new", { conversationId: conversation.id });
    return NextResponse.json({ conversation: { id: conversation.id } }, { status: 201 });
  }

  const { participantIds, name } = parsed.data;
  const uniqueIds = Array.from(new Set([...participantIds, user.id]));
  const conversation = await prisma.conversation.create({
    data: {
      isGroup: true,
      name,
      participants: { create: uniqueIds.map((id) => ({ userId: id })) },
    },
  });

  for (const id of uniqueIds) {
    if (id !== user.id) {
      getIO()?.to(userRoom(id)).emit("conversation:new", { conversationId: conversation.id });
    }
  }

  return NextResponse.json({ conversation: { id: conversation.id } }, { status: 201 });
}
